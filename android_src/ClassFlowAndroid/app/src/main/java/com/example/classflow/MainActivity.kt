package com.example.classflow

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import com.example.classflow.R
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import org.json.JSONObject
import retrofit2.HttpException

private val CoinyFont = FontFamily(Font(R.font.coiny))

private val ClassFlowTypography = Typography(displayLarge = TextStyle(fontFamily = CoinyFont), displayMedium = TextStyle(fontFamily = CoinyFont), displaySmall = TextStyle(fontFamily = CoinyFont), headlineLarge = TextStyle(fontFamily = CoinyFont), headlineMedium = TextStyle(fontFamily = CoinyFont), headlineSmall = TextStyle(fontFamily = CoinyFont), titleLarge = TextStyle(fontFamily = CoinyFont), titleMedium = TextStyle(fontFamily = CoinyFont), titleSmall = TextStyle(fontFamily = CoinyFont), bodyLarge = TextStyle(fontFamily = CoinyFont), bodyMedium = TextStyle(fontFamily = CoinyFont), bodySmall = TextStyle(fontFamily = CoinyFont), labelLarge = TextStyle(fontFamily = CoinyFont), labelMedium = TextStyle(fontFamily = CoinyFont), labelSmall = TextStyle(fontFamily = CoinyFont))
private val FlowPurple = Color(0xFF4056A1)
private val FlowBackground = Color(0xFFF4F6FB)
private val FlowInk = Color(0xFF263247)
private val FlowMuted = Color(0xFF77829B)
private val FlowBorder = Color(0xFFE1E5F0)
private val FlowRed = Color(0xFFE45B65)
private val FlowYellow = Color(0xFFFFC94A)
private val FlowPalePurple = Color(0xFFEEF0FA)
private val FlowPaleYellow = Color(0xFFFFF6D9)

private val ClassFlowColors = lightColorScheme(
    primary = FlowPurple,
    onPrimary = Color.White,
    secondary = FlowYellow,
    background = FlowBackground,
    surface = Color.White,
    onBackground = FlowInk,
    onSurface = FlowInk,
    error = FlowRed
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = ClassFlowColors, typography = ClassFlowTypography) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = FlowBackground
                ) {
                    ClassFlowApp()
                }
            }
        }
    }
}

// Turn a Retrofit error into the backend's message, e.g. "Wrong email or password".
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
    val context = androidx.compose.ui.platform.LocalContext.current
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

    // Keep Browser, Electron, and Android synchronized through the same backend.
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

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 18.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        "ClassFlow",
                        fontSize = 34.sp,
                        fontWeight = FontWeight.ExtraBold,
                        fontFamily = CoinyFont,
                        color = FlowPurple
                    )
                    Text("Stay focused, Stay on track.", color = FlowMuted, fontSize = 13.sp)
                }
                TextButton(onClick = {
                    token = ""
                    userName = ""
                    tasks = emptyList()
                    prefs.edit().clear().apply()
                }) {
                    Text("Logout", color = FlowPurple, fontWeight = FontWeight.SemiBold)
                }
            }
            Spacer(Modifier.height(4.dp))
            Text("Hi, $userName!", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = FlowInk)
            Text("Manage your academic tasks in one place.", color = FlowMuted, fontSize = 13.sp)
        }

        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, FlowBorder),
                elevation = CardDefaults.cardElevation(defaultElevation = 0.dp)
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("My Dashboard", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = FlowInk)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        StatBox("Total tasks", total.toString(), Modifier.weight(1f), FlowPalePurple)
                        StatBox("Completed", completed.toString(), Modifier.weight(1f), FlowPaleYellow)
                    }
                    LinearProgressIndicator(
                        progress = { (percent.coerceIn(0, 100)) / 100f },
                        modifier = Modifier.fillMaxWidth().height(9.dp),
                        color = FlowPurple,
                        trackColor = FlowPalePurple
                    )
                    Text("Your progress: $percent%", color = FlowMuted, fontSize = 12.sp)
                }
            }
        }

        item {
            OutlinedTextField(
                value = search,
                onValueChange = { search = it },
                label = { Text("Search your tasks") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                colors = flowTextFieldColors()
            )
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                listOf("All", "Pending", "Completed").forEach { name ->
                    FilterChip(
                        selected = filter == name,
                        onClick = { filter = name },
                        label = { Text(name, fontWeight = FontWeight.SemiBold) },
                        shape = RoundedCornerShape(14.dp),
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = FlowPurple,
                            selectedLabelColor = Color.White,
                            containerColor = Color.White,
                            labelColor = FlowInk
                        ),
                    )
                }
            }
        }

        item {
            Button(
                onClick = { showAdd = true },
                modifier = Modifier.fillMaxWidth().height(52.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = FlowPurple)
            ) {
                Text("+  Add Task", fontSize = 16.sp, fontWeight = FontWeight.Bold)
            }
        }

        if (loading) {
            item {
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = FlowPurple)
                }
            }
        }

        if (message.isNotBlank()) {
            item { Text(message, color = MaterialTheme.colorScheme.error, fontSize = 13.sp) }
        }

        if (shownTasks.isEmpty() && !loading) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, FlowBorder)
                ) {
                    Text(
                        "No tasks here yet. Add your first task!",
                        modifier = Modifier.padding(18.dp),
                        color = FlowMuted
                    )
                }
            }
        }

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
        item { Spacer(Modifier.height(12.dp)) }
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
private fun StatBox(label: String, value: String, modifier: Modifier = Modifier, tint: Color) {
    Surface(
        modifier = modifier,
        color = tint,
        shape = RoundedCornerShape(15.dp)
    ) {
        Column(Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
            Text(value, fontSize = 23.sp, fontWeight = FontWeight.Bold, color = FlowPurple)
            Text(label, fontSize = 11.sp, color = FlowMuted)
        }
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
        modifier = Modifier.fillMaxSize().background(FlowBackground).verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(Modifier.height(28.dp))
        Text(
            "ClassFlow",
            fontSize = 42.sp,
            fontWeight = FontWeight.ExtraBold,
            fontFamily = CoinyFont,
            color = FlowPurple
        )
        Text("Stay focused, Stay on track.", color = FlowMuted, fontSize = 14.sp)
        Spacer(Modifier.height(26.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            border = BorderStroke(1.dp, FlowBorder),
            elevation = CardDefaults.cardElevation(defaultElevation = 0.dp)
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    if (isRegister) "Create your account" else "Welcome back!",
                    fontSize = 21.sp,
                    fontWeight = FontWeight.Bold,
                    color = FlowInk
                )
                Text(
                    if (isRegister) "Sign up to organize your study tasks." else "Log in to manage your study tasks.",
                    color = FlowMuted,
                    fontSize = 13.sp
                )
                if (isRegister) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        label = { Text("Name") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = flowTextFieldColors()
                    )
                }
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("Email") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = flowTextFieldColors()
                )
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    shape = RoundedCornerShape(14.dp),
                    colors = flowTextFieldColors()
                )
                Button(
                    onClick = { onLogin(name.trim(), email.trim(), password, isRegister) },
                    enabled = !loading && email.isNotBlank() && password.isNotBlank() &&
                        (!isRegister || name.isNotBlank()),
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                    shape = RoundedCornerShape(15.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = FlowPurple)
                ) {
                    Text(if (isRegister) "Register" else "Login", fontWeight = FontWeight.Bold)
                }
                TextButton(
                    onClick = { isRegister = !isRegister },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        if (isRegister) "Already have an account? Login" else "No account? Register",
                        color = FlowPurple
                    )
                }
                if (loading) {
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = FlowPurple)
                    }
                }
                if (message.isNotBlank()) {
                    Text(message, color = MaterialTheme.colorScheme.error, fontSize = 13.sp)
                }
            }
        }
        Spacer(Modifier.height(28.dp))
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
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(19.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, FlowBorder),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(7.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = if (done) "★" else "☆",
                    color = if (done) FlowYellow else FlowRed,
                    fontSize = 30.sp,
                    modifier = Modifier.clickable { onToggle(!done) }.padding(end = 10.dp)
                )
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        task.title,
                        fontWeight = FontWeight.Bold,
                        fontSize = 17.sp,
                        color = FlowInk,
                        textDecoration = if (done) TextDecoration.LineThrough else null
                    )
                    Text(
                        if (task.deadlineText().isBlank()) "No deadline" else "Deadline: ${task.deadlineText()}",
                        color = FlowMuted,
                        fontSize = 11.sp
                    )
                }
            }
            if (!task.description.isNullOrBlank()) {
                Text(task.description, color = FlowMuted, fontSize = 13.sp)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                SmallTag(task.category, FlowPalePurple, FlowPurple)
                SmallTag("${task.priority} priority", FlowPaleYellow, FlowInk)
                if (done) SmallTag("Completed", FlowPaleYellow, FlowInk)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = onEdit,
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, FlowBorder)
                ) { Text("Edit", color = FlowPurple) }
                OutlinedButton(
                    onClick = onDelete,
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, Color(0xFFF1D5D8))
                ) { Text("Delete", color = FlowRed) }
            }
        }
    }
}

@Composable
private fun SmallTag(text: String, background: Color, foreground: Color) {
    Surface(color = background, shape = RoundedCornerShape(8.dp)) {
        Text(
            text,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
            color = foreground,
            fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold
        )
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
        shape = RoundedCornerShape(22.dp),
        containerColor = Color.White,
        title = {
            Text(title, color = FlowPurple, fontWeight = FontWeight.Bold, fontSize = 21.sp)
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(9.dp)
            ) {
                OutlinedTextField(
                    value = taskTitle,
                    onValueChange = { taskTitle = it },
                    label = { Text("Task title") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(13.dp),
                    colors = flowTextFieldColors()
                )
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("Description") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(13.dp),
                    colors = flowTextFieldColors()
                )
                Text("Category", fontWeight = FontWeight.Bold, color = FlowInk)
                Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                    listOf("Assignments", "Exams", "Projects").forEach { name ->
                        FilterChip(
                            selected = category == name,
                            onClick = { category = name },
                            label = { Text(name, fontSize = 11.sp) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = FlowPurple,
                                selectedLabelColor = Color.White
                            )
                        )
                    }
                }
                Text("Priority", fontWeight = FontWeight.Bold, color = FlowInk)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("Low", "Medium", "High").forEach { name ->
                        FilterChip(
                            selected = priority == name,
                            onClick = { priority = name },
                            label = { Text(name) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = FlowPurple,
                                selectedLabelColor = Color.White
                            )
                        )
                    }
                }
                Text("Status", fontWeight = FontWeight.Bold, color = FlowInk)
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    listOf("To Do", "In Progress", "Completed").forEach { name ->
                        FilterChip(
                            selected = status == name,
                            onClick = { status = name },
                            label = { Text(name, fontSize = 10.sp) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = FlowPurple,
                                selectedLabelColor = Color.White
                            )
                        )
                    }
                }
                OutlinedTextField(
                    value = deadline,
                    onValueChange = { deadline = it },
                    label = { Text("Deadline (YYYY-MM-DD)") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(13.dp),
                    colors = flowTextFieldColors()
                )
                if (error.isNotBlank()) {
                    Text(error, color = MaterialTheme.colorScheme.error, fontSize = 12.sp)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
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
                },
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = FlowPurple)
            ) { Text("Save") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel", color = FlowMuted) }
        }
    )
}

@Composable
private fun flowTextFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedBorderColor = FlowPurple,
    unfocusedBorderColor = FlowBorder,
    focusedLabelColor = FlowPurple,
    cursorColor = FlowPurple,
    focusedTextColor = FlowInk,
    unfocusedTextColor = FlowInk
)
