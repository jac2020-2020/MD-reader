// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::io::Write;

const SINGLE_INSTANCE_PORT: u16 = 45678;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    
    // 如果有文件路径参数，尝试发送给已有实例
    if args.len() > 1 {
        let path = args[1].clone();
        if send_to_existing_instance(&path) {
            return; // 成功发送，退出新实例
        }
    }
    
    // 没有已有实例，启动应用
    tauri_app_lib::run();
}

fn send_to_existing_instance(path: &str) -> bool {
    match std::net::TcpStream::connect(format!("127.0.0.1:{}", SINGLE_INSTANCE_PORT)) {
        Ok(mut stream) => {
            // 发送路径长度（4字节）和路径
            let path_bytes = path.as_bytes();
            let len = path_bytes.len() as u32;
            if stream.write_all(&len.to_be_bytes()).is_ok() {
                if stream.write_all(path_bytes).is_ok() {
                    return true;
                }
            }
            false
        }
        Err(_) => false,
    }
}
