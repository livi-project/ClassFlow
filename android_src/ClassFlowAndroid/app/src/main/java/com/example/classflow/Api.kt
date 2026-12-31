package com.example.classflow

import com.google.gson.JsonObject
import com.google.gson.annotations.SerializedName
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path

// Every backend reply looks like { success, message, data }
data class ApiResponse<T>(
    val success: Boolean,
    val message: String?,
    val data: T?
)

data class User(
    val id: Int,
    val name: String,
    val email: String
)

data class LoginData(
    val token: String,
    val user: User
)

data class RegisterRequest(val name: String, val email: String, val password: String)
data class LoginRequest(val email: String, val password: String)

// One row from the tasks table in MySQL
data class Task(
    val id: Int,
    @SerializedName("user_id") val userId: Int,
    val title: String,
    val description: String?,
    val category: String,
    val priority: String,
    val status: String,
    val deadline: String?,
    @SerializedName("created_at") val createdAt: String?
) {
    // MySQL DATE can come back as 2027-01-05 or 2027-01-05T00:00:00.000Z
    fun deadlineText(): String = deadline?.take(10) ?: ""
}

data class TaskRequest(
    val title: String,
    val description: String,
    val category: String,
    val priority: String,
    val status: String,
    val deadline: String?
)

interface ClassFlowApi {

    @POST("auth/register")
    suspend fun register(@Body body: RegisterRequest): ApiResponse<User>

    @POST("auth/login")
    suspend fun login(@Body body: LoginRequest): ApiResponse<LoginData>

    @GET("auth/profile")
    suspend fun profile(@Header("Authorization") auth: String): ApiResponse<User>

    @GET("tasks")
    suspend fun getTasks(@Header("Authorization") auth: String): ApiResponse<List<Task>>

    @GET("tasks/{id}")
    suspend fun getTask(
        @Header("Authorization") auth: String,
        @Path("id") id: Int
    ): ApiResponse<Task>

    @POST("tasks")
    suspend fun addTask(
        @Header("Authorization") auth: String,
        @Body body: TaskRequest
    ): ApiResponse<Task>

    @PUT("tasks/{id}")
    suspend fun updateTask(
        @Header("Authorization") auth: String,
        @Path("id") id: Int,
        @Body body: TaskRequest
    ): ApiResponse<Task>

    @DELETE("tasks/{id}")
    suspend fun deleteTask(
        @Header("Authorization") auth: String,
        @Path("id") id: Int
    ): ApiResponse<Any>

    // Dashboard/progress numbers can be null (SUM with no tasks), so read them as JsonObject
    @GET("dashboard")
    suspend fun dashboard(@Header("Authorization") auth: String): ApiResponse<JsonObject>

    @GET("progress")
    suspend fun progress(@Header("Authorization") auth: String): ApiResponse<JsonObject>
}

object ApiClient {
    // 10.0.2.2 is how the Android emulator reaches the computer running the server
    private const val BASE_URL = "http://10.0.2.2:3000/api/"

    val api: ClassFlowApi = Retrofit.Builder()
        .baseUrl(BASE_URL)
        .addConverterFactory(GsonConverterFactory.create())
        .build()
        .create(ClassFlowApi::class.java)
}

// Read an int that might be a number, a string, or null
fun JsonObject?.intOrZero(key: String): Int {
    val value = this?.get(key) ?: return 0
    if (value.isJsonNull) return 0
    return try {
        value.asInt
    } catch (e: Exception) {
        value.asString.toDoubleOrNull()?.toInt() ?: 0
    }
}
