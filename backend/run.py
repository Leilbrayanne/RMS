import uvicorn
import socket

def find_available_port(start_port=8000, max_attempts=10):
    for port in range(start_port, start_port + max_attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("0.0.0.0", port))
                return port
            except OSError:
                continue
    return start_port

if __name__ == "__main__":
    port = find_available_port(8000)
    print(f"\n=======================================================")
    print(f"Starting REMS API server on: http://0.0.0.0:{port}")
    print(f"Interactive Swagger Docs:   http://0.0.0.0:{port}/docs")
    print(f"=======================================================\n")
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
