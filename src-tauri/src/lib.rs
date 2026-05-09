use std::fs;
use std::io::Read;
use std::path::Path;
use std::sync::Mutex;
use notify::{Config, Event, RecommendedWatcher, RecursiveMode, Watcher};
use serde::{Deserialize, Serialize};
use tauri::{command, AppHandle, Emitter, State};

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct FileInfo {
    pub path: String,
    pub content: String,
    pub name: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct AppConfig {
    pub theme: String,
    pub recent_files: Vec<String>,
}

impl Default for AppConfig {
    fn default() -> Self {
        AppConfig {
            theme: "github-light".to_string(),
            recent_files: Vec::new(),
        }
    }
}

pub struct AppState {
    pub watcher: Mutex<Option<RecommendedWatcher>>,
    pub current_file: Mutex<Option<String>>,
}

#[command]
fn read_file(path: String) -> Result<FileInfo, String> {
    let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    let name = Path::new(&path)
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("Untitled")
        .to_string();
    Ok(FileInfo { path, content, name })
}

#[command]
fn write_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| e.to_string())
}

#[command]
fn watch_file(
    app: AppHandle,
    path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let mut watcher_guard = state.watcher.lock().map_err(|e| e.to_string())?;
    let mut current_file_guard = state.current_file.lock().map_err(|e| e.to_string())?;

    *current_file_guard = Some(path.clone());

    let app_clone = app.clone();
    let path_clone = path.clone();

    let watcher = RecommendedWatcher::new(
        move |res: Result<Event, notify::Error>| {
            if let Ok(event) = res {
                if event.kind.is_modify() {
                    if event.paths.iter().any(|p| p.to_string_lossy() == path_clone) {
                        let _ = app_clone.emit("file-changed", path_clone.clone());
                    }
                }
            }
        },
        Config::default(),
    )
    .map_err(|e| e.to_string())?;

    let mut watcher = watcher;
    watcher
        .watch(Path::new(&path), RecursiveMode::NonRecursive)
        .map_err(|e| e.to_string())?;

    *watcher_guard = Some(watcher);
    Ok(())
}

#[command]
fn unwatch_file(state: State<'_, AppState>) -> Result<(), String> {
    let mut watcher_guard = state.watcher.lock().map_err(|e| e.to_string())?;
    let mut current_file_guard = state.current_file.lock().map_err(|e| e.to_string())?;
    *watcher_guard = None;
    *current_file_guard = None;
    Ok(())
}

#[command]
fn load_config() -> Result<AppConfig, String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config dir")?
        .join("MDReader");
    let config_path = config_dir.join("config.json");

    if !config_path.exists() {
        return Ok(AppConfig::default());
    }

    let content = fs::read_to_string(&config_path).map_err(|e| e.to_string())?;
    let config: AppConfig = serde_json::from_str(&content).unwrap_or_default();
    Ok(config)
}

#[command]
fn save_config(config: AppConfig) -> Result<(), String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config dir")?
        .join("MDReader");
    fs::create_dir_all(&config_dir).map_err(|e| e.to_string())?;
    let config_path = config_dir.join("config.json");
    let json = serde_json::to_string_pretty(&config).map_err(|e| e.to_string())?;
    fs::write(&config_path, json).map_err(|e| e.to_string())
}

#[command]
fn set_as_default_app() -> Result<(), String> {
    use winreg::enums::*;
    use winreg::RegKey;

    let exe_path = std::env::current_exe().map_err(|e| e.to_string())?;
    let exe_path_str = exe_path.to_string_lossy().to_string();

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);

    let (ext_key, _) = hkcu
        .create_subkey("Software\\Classes\\.md")
        .map_err(|e| e.to_string())?;
    ext_key
        .set_value("", &"MDReader.md")
        .map_err(|e| e.to_string())?;

    let (app_key, _) = hkcu
        .create_subkey("Software\\Classes\\MDReader.md\\shell\\open\\command")
        .map_err(|e| e.to_string())?;
    app_key
        .set_value("", &format!("\"{}\" \"%1\"", exe_path_str))
        .map_err(|e| e.to_string())?;

    let (app_key2, _) = hkcu
        .create_subkey("Software\\Classes\\MDReader.md")
        .map_err(|e| e.to_string())?;
    app_key2
        .set_value("", &"Markdown Document")
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[command]
fn is_default_app() -> Result<bool, String> {
    use winreg::enums::*;
    use winreg::RegKey;

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let ext_key = hkcu.open_subkey("Software\\Classes\\.md");
    
    if let Ok(key) = ext_key {
        let value: Result<String, _> = key.get_value("");
        if let Ok(val) = value {
            return Ok(val == "MDReader.md");
        }
    }

    Ok(false)
}

#[command]
fn get_cli_args() -> Vec<String> {
    std::env::args().collect()
}

fn start_single_instance_server(app_handle: AppHandle) {
    let listener = match std::net::TcpListener::bind(format!("127.0.0.1:{}", crate::SINGLE_INSTANCE_PORT)) {
        Ok(l) => l,
        Err(e) => {
            eprintln!("Failed to bind single instance port: {}", e);
            return;
        }
    };
    
    listener.set_nonblocking(true).ok();
    
    loop {
        match listener.accept() {
            Ok((mut stream, _)) => {
                let app_handle = app_handle.clone();
                std::thread::spawn(move || {
                    let mut len_bytes = [0u8; 4];
                    if stream.read_exact(&mut len_bytes).is_ok() {
                        let len = u32::from_be_bytes(len_bytes) as usize;
                        let mut buffer = vec![0u8; len];
                        if stream.read_exact(&mut buffer).is_ok() {
                            if let Ok(path) = String::from_utf8(buffer) {
                                let _ = app_handle.emit("open-file", path);
                            }
                        }
                    }
                });
            }
            Err(ref e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                std::thread::sleep(std::time::Duration::from_millis(100));
            }
            Err(e) => {
                eprintln!("Single instance server error: {}", e);
                break;
            }
        }
    }
}

pub const SINGLE_INSTANCE_PORT: u16 = 45678;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let state = AppState {
        watcher: Mutex::new(None),
        current_file: Mutex::new(None),
    };

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(state)
        .invoke_handler(tauri::generate_handler![
            read_file,
            write_file,
            watch_file,
            unwatch_file,
            load_config,
            save_config,
            set_as_default_app,
            is_default_app,
            get_cli_args
        ])
        .setup(|app| {
            // 启动 TCP 监听用于单实例通信
            let app_handle = app.handle().clone();
            std::thread::spawn(move || {
                start_single_instance_server(app_handle);
            });
            
            // 检查命令行参数，如果有文件路径，发送给前端
            let args: Vec<String> = std::env::args().collect();
            if args.len() > 1 {
                let file_path = args[1].clone();
                let app_handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(800));
                    let _ = app_handle.emit("open-file", file_path);
                });
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
