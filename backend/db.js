const mysql=require('mysql2/promise');require('dotenv').config();
const pool=mysql.createPool({host:process.env.DB_HOST||'localhost',user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',database:process.env.DB_NAME||'classflow',waitForConnections:true, allowPublicKeyRetrieval:true});
async function initDb(){
 const c=await mysql.createConnection({host:process.env.DB_HOST||'localhost',user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',allowPublicKeyRetrieval:true});
 await c.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME||'classflow'}`);await c.end();
 await pool.query(`CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(100) NOT NULL,email VARCHAR(150) UNIQUE NOT NULL,password VARCHAR(255) NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
 await pool.query(`CREATE TABLE IF NOT EXISTS tasks(id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,title VARCHAR(200) NOT NULL,description TEXT,category ENUM('Assignments','Exams','Projects') DEFAULT 'Assignments',priority ENUM('High','Medium','Low') DEFAULT 'Medium',status ENUM('To Do','In Progress','Completed') DEFAULT 'To Do',deadline DATE NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)`);
}
module.exports={pool,initDb};
