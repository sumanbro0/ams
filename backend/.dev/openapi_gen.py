#!/usr/bin/env python3
"""
File watcher for Django Ninja projects.
Watches for changes in api.py or schema.py and regenerates OpenAPI client.
"""
import os
import sys
import time
import subprocess
from pathlib import Path
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler


class OpenAPIRegenerator(FileSystemEventHandler):
    def __init__(self, frontend_dir, debounce_seconds=2):
        self.frontend_dir = Path(frontend_dir)
        self.debounce_seconds = debounce_seconds
        self.last_run = 0
        
    def should_process(self, path):
        """Check if the file should trigger regeneration."""
        path = Path(path)
        return path.name in ('api.py', 'schema.py') and path.suffix == '.py'
    
    def regenerate_client(self):
        """Run the OpenAPI generate command."""
        current_time = time.time()
        
        # Debounce: skip if run too recently
        if current_time - self.last_run < self.debounce_seconds:
            return
        
        self.last_run = current_time
        
        print(f"\n[{time.strftime('%H:%M:%S')}] Regenerating OpenAPI client...")
        
        try:
            # Change to frontend directory and run the command
            result = subprocess.run(
                ['npx', 'openapi-ts'],
                cwd=self.frontend_dir,
                capture_output=True,
                text=True,
                timeout=60,
                shell=True
            )
            
            if result.returncode == 0:
                print(f"✓ OpenAPI client generated successfully")
            else:
                print(f"✗ Generation failed:")
                print(result.stderr)
                
        except subprocess.TimeoutExpired:
            print("✗ Command timed out")
        except FileNotFoundError:
            print("✗ npm not found. Make sure Node.js is installed.")
        except Exception as e:
            print(f"✗ Error: {e}")
    
    def on_modified(self, event):
        if not event.is_directory and self.should_process(event.src_path):
            print(f"Detected change: {event.src_path}")
            self.regenerate_client()

def should_ignore_directory(path):
    """Check if directory should be ignored."""
    ignore_dirs = {'.venv', 'venv', 'node_modules', '.git', '__pycache__', '.tox'}
    return any(part in ignore_dirs for part in Path(path).parts)

def main():
    # Get project root (assumes script is run from project root)
    project_root = Path.cwd()
    frontend_dir = project_root.parent / 'frontend'
    
    # Validate directories
    if not frontend_dir.exists():
        print(f"Error: Frontend directory not found at {frontend_dir}")
        sys.exit(1)
    
    print(f"Watching for api.py and schema.py changes in: {project_root}")
    print(f"Frontend directory: {frontend_dir}")
    print("Press Ctrl+C to stop\n")
    
    event_handler = OpenAPIRegenerator(frontend_dir)
    observer = Observer()
    for item in project_root.iterdir():
        if item.is_dir() and not should_ignore_directory(item):
            observer.schedule(event_handler, str(item), recursive=True)
    observer.start()
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping watcher...")
        observer.stop()
    
    observer.join()


if __name__ == '__main__':
    main()


# run with uv run --with watchdog .\.dev\openapi_gen.py