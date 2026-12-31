package com.example.classflow

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import org.json.JSONObject
import retrofit2.HttpException

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    ClassFlowApp()
                }
            }
        }
    }
}

// Turn a Retrofit error into the backend's message, e.g. "Wrong email or password"
fun errorMessage(e: Exception): String {
    if (e is HttpException) {
        val body = e.response()?.errorBody()?.string()
        if (!body.isNullOrBlank()) {
            try {
                val message = JSONObject(body).optString("message")
                if (message.isNotBlank()) return message
            } catch (ignored: Exception) {
            }
        }
        return "Server error ${e.code()}"
    }
    return "Cannot connect to server. Is the backend running on port 3000?"
}

@Composable
fun ClassFlowApp() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("classflow", Context.MODE_PRIVATE) }
    val scope = rememberCoroutineScope()

    var token by remember { mutableStateOf(prefs.getString("token", "") ?: "") }
    var userName by remember { mutableStateOf(prefs.getString("name", "") ?: "") }
    var tasks by remember { mutableStateOf<List<Task>>(emptyList()) }
    var total by remember { mutableStateOf(0) }
    var completed by remember { mutableStateOf(0) }
    var percent by remember { mutableStateOf(0) }
    var loading by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var search by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("All") }
    var showAdd by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<Task?>(null) }

    fun auth() = "Bearer $token"

    // Always reload from the server so Browser/Electron/Android stay in sync
    suspend fun loadTasks() {
        if (token.isBlank()) return
        loading = true
        try {
            val taskResult = ApiClient.api.getTasks(auth())
            tasks = taskResult.data ?: emptyList()
            val progress = ApiClient.api.progress(auth()).data
            total = progress.intOrZero("total")
            completed = progress.intOrZero("completed")
            percent = progress.intOrZero("percent")
            message = ""
        } catch (e: Exception) {
            message = errorMessage(e)
            if (e is HttpException && e.code() == 401) {
                token = ""
                prefs.edit().clear().apply()
            }
        } finally {
            loading = false
        }
    }

    LaunchedEffect(token) {
        if (token.isNotBlank()) loadTasks()
    }

    if (token.isBlank()) {
        LoginScreen(
            message = message,
            loading = loading,
            onLogin = { name, email, password, isRegister ->
                scope.launch {
                    loading = true
                    try {
                        if (isRegister) {
                            // Register does not return a token, so log in right after
                            ApiClient.api.register(RegisterRequest(name, email, password))
                        }
                        val result = ApiClient.api.login(LoginRequest(email, password))
                        val data = result.data
                        if (data != null) {
                            token = data.token
                            userName = data.user.name
                            prefs.edit()
                                .putString("token", data.token)
                                .putString("name", data.user.name)
                                .apply()
                            message = ""
                        } else {
                            message = result.message ?: "Login failed"
                        }
                    } catch (e: Exception) {
                        message = errorMessage(e)
                    } finally {
                        loading = false
                    }
                }
            }
        )
        return
    }

    val shownTasks = tasks.filter { task ->
        val matchesSearch = task.title.contains(search, ignoreCase = true) ||
            (task.description ?: "").contains(search, ignoreCase = true)
        val matchesFilter = when (filter) {
            "Pending" -> task.status != "Completed"
            "Completed" -> task.status == "Completed"
            else -> true
        }
        matchesSearch && matchesFilter
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("ClassFlow", fontSize = 28.sp, fontWeight = FontWeight.Bold)
        Text("Logged in as $userName")
        Spacer(Modifier.height(8.dp))

        // Dashboard
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text("My Dashboard", fontWeight = FontWeight.Bold, fontSize = 18.sp)
                Text("Total tasks: $total    Completed: $completed")
                Spacer(Modifier.height(6.dp))
                LinearProgressIndicator(
                    progress = { percent / 100f },
                    modifier = Modifier.fillMaxWidth()
                )
                Text("Progress: $percent%")
            }
        }
        Spacer(Modifier.height(10.dp))

        OutlinedTextField(
            value = search,
            onValueChange = { search = it },
            label = { Text("Search your tasks") },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("All", "Pending", "Completed").forEach { name ->
                FilterChip(
                    selected = filter == name,
                    onClick = { filter = name },
                    label = { Text(name) }
                )
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { showAdd = true }) { Text("Add Task") }
            OutlinedButton(onClick = { scope.launch { loadTasks() } }) { Text("Refresh") }
            OutlinedButton(onClick = {
                token = ""
                userName = ""
                tasks = emptyList()
                prefs.edit().clear().apply()
            }) { Text("Logout") }
        }

        if (loading) {
            Spacer(Modifier.height(10.dp))
            CircularProgressIndicator()
        }
        if (message.isNotBlank()) {
            Spacer(Modifier.height(6.dp))
            Text(message, color = MaterialTheme.colorScheme.error)
        }
        Spacer(Modifier.height(10.dp))

        if (shownTasks.isEmpty() && !loading) {
            Text("No tasks here yet.")
        }

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(shownTasks, key = { it.id }) { task ->
                TaskCard(
                    task = task,
                    onToggle = { checked ->
                        scope.launch {
                            try {
                                ApiClient.api.updateTask(
                                    auth(), task.id,
                                    TaskRequest(
                                        title = task.title,
                                        description = task.description ?: "",
                                        category = task.category,
                                        priority = task.priority,
                                        status = if (checked) "Completed" else "To Do",
                                        deadline = task.deadlineText().ifBlank { null }
                                    )
                                )
                                loadTasks()
                            } catch (e: Exception) {
                                message = errorMessage(e)
                            }
                        }
                    },
                    onEdit = { editing = task },
                    onDelete = {
                        scope.launch {
                            try {
                                ApiClient.api.deleteTask(auth(), task.id)
                                loadTasks()
                            } catch (e: Exception) {
                                message = errorMessage(e)
                            }
                        }
                    }
                )
            }
        }
    }

    if (showAdd) {
        TaskDialog(
            title = "Add Task",
            initial = null,
            onDismiss = { showAdd = false },
            onSave = { request ->
                showAdd = false
                scope.launch {
                    try {
                        ApiClient.api.addTask(auth(), request)
                        loadTasks()
                    } catch (e: Exception) {
                        message = errorMessage(e)
                    }
                }
            }
        )
    }

    editing?.let { task ->
        TaskDialog(
            title = "Edit Task",
            initial = task,
            onDismiss = { editing = null },
            onSave = { request ->
                editing = null
                scope.launch {
                    try {
                        ApiClient.api.updateTask(auth(), task.id, request)
                        loadTasks()
                    } catch (e: Exception) {
                        message = errorMessage(e)
                    }
                }
            }
        )
    }
}

@Composable
fun LoginScreen(
    message: String,
    loading: Boolean,
    onLogin: (name: String, email: String, password: String, isRegister: Boolean) -> Unit
) {
    var isRegister by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text("ClassFlow", fontSize = 32.sp, fontWeight = FontWeight.Bold)
        Text("Keep your studies in flow")
        Spacer(Modifier.height(20.dp))

        if (isRegister) {
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                label = { Text("Name") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true
            )
            Spacer(Modifier.height(8.dp))
        }
        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email") },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true
        )
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true,
            visualTransformation = PasswordVisualTransformation()
        )
        Spacer(Modifier.height(16.dp))

        Button(
            onClick = { onLogin(name.trim(), email.trim(), password, isRegister) },
            enabled = !loading && email.isNotBlank() && password.isNotBlank() &&
                (!isRegister || name.isNotBlank()),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (isRegister) "Register" else "Login")
        }
        TextButton(
            onClick = { isRegister = !isRegister },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (isRegister) "Already have an account? Login" else "No account? Register")
        }

        if (loading) CircularProgressIndicator()
        if (message.isNotBlank()) {
            Text(message, color = MaterialTheme.colorScheme.error)
        }
    }
}

@Composable
fun TaskCard(
    task: Task,
    onToggle: (Boolean) -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    val done = task.status == "Completed"
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = done, onCheckedChange = onToggle)
                Text(
                    task.title,
                    fontWeight = FontWeight.Bold,
                    fontSize = 17.sp,
                    textDecoration = if (done) TextDecoration.LineThrough else null
                )
            }
            if (!task.description.isNullOrBlank()) {
                Text(task.description)
            }
            Text("${task.category}  •  ${task.priority} Priority  •  ${task.status}")
            Text(
                if (task.deadlineText().isBlank()) "No deadline"
                else "Deadline: ${task.deadlineText()}"
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onEdit) { Text("Edit") }
                OutlinedButton(onClick = onDelete) { Text("Delete") }
            }
        }
    }
}

@Composable
fun TaskDialog(
    title: String,
    initial: Task?,
    onDismiss: () -> Unit,
    onSave: (TaskRequest) -> Unit
) {
    var taskTitle by remember { mutableStateOf(initial?.title ?: "") }
    var description by remember { mutableStateOf(initial?.description ?: "") }
    var category by remember { mutableStateOf(initial?.category ?: "Assignments") }
    var priority by remember { mutableStateOf(initial?.priority ?: "Medium") }
    var status by remember { mutableStateOf(initial?.status ?: "To Do") }
    var deadline by remember { mutableStateOf(initial?.deadlineText() ?: "") }
    var error by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = taskTitle,
                    onValueChange = { taskTitle = it },
                    label = { Text("Title") },
                    singleLine = true
                )
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("Description") }
                )
                Text("Category", fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("Assignments", "Exams", "Projects").forEach { name ->
                        FilterChip(
                            selected = category == name,
                            onClick = { category = name },
                            label = { Text(name) }
                        )
                    }
                }
                Text("Priority", fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("Low", "Medium", "High").forEach { name ->
                        FilterChip(
                            selected = priority == name,
                            onClick = { priority = name },
                            label = { Text(name) }
                        )
                    }
                }
                Text("Status", fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("To Do", "In Progress", "Completed").forEach { name ->
                        FilterChip(
                            selected = status == name,
                            onClick = { status = name },
                            label = { Text(name) }
                        )
                    }
                }
                OutlinedTextField(
                    value = deadline,
                    onValueChange = { deadline = it },
                    label = { Text("Deadline (YYYY-MM-DD, can be empty)") },
                    singleLine = true
                )
                if (error.isNotBlank()) {
                    Text(error, color = MaterialTheme.colorScheme.error)
                }
            }
        },
        confirmButton = {
            Button(onClick = {
                val date = deadline.trim()
                when {
                    taskTitle.isBlank() -> error = "Title is required"
                    date.isNotBlank() && !Regex("""\d{4}-\d{2}-\d{2}""").matches(date) ->
                        error = "Deadline must look like 2027-01-05"
                    else -> onSave(
                        TaskRequest(
                            title = taskTitle.trim(),
                            description = description.trim(),
                            category = category,
                            priority = priority,
                            status = status,
                            deadline = date.ifBlank { null }
                        )
                    )
                }
            }) { Text("Save") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}
