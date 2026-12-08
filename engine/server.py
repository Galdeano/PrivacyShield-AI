import sys
import os
import threading

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(CURRENT_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List, Any, Optional

app = FastAPI(title="Text Anonymizer Engine", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_engine_service = None
_engine_loading = False
_engine_ready = False
_engine_error = None
_engine_lock = threading.Lock()

def _load_engine_worker():
    global _engine_service, _engine_ready, _engine_error, _engine_loading
    try:
        print("[Engine] Initializing spaCy & Presidio models in background...", flush=True)
        from engine.anonymizer_core import engine_service
        with _engine_lock:
            _engine_service = engine_service
            _engine_ready = True
        print("[Engine] Models loaded successfully! Engine is ready.", flush=True)
    except Exception as e:
        import traceback
        _engine_error = str(e)
        print(f"[Engine] Error loading models: {e}", flush=True)
        traceback.print_exc()
    finally:
        _engine_loading = False

def get_engine():
    global _engine_service, _engine_ready
    if _engine_service is not None:
        return _engine_service
    with _engine_lock:
        if _engine_service is None:
            from engine.anonymizer_core import engine_service
            _engine_service = engine_service
            _engine_ready = True
    return _engine_service

@app.on_event("startup")
def startup_event():
    global _engine_loading
    _engine_loading = True
    loader_thread = threading.Thread(target=_load_engine_worker, daemon=True)
    loader_thread.start()

class AnalyzePayload(BaseModel):
    text: str
    language: str = "fr"
    categories: Optional[List[str]] = None

class AnonymizePayload(BaseModel):
    text: str
    mappings: Dict[str, str]

class DeanonymizePayload(BaseModel):
    text: str
    mappings: Dict[str, str]

class InstallModelPayload(BaseModel):
    language: str

@app.get("/health")
def health():
    return {
        "status": "ok" if _engine_ready else "initializing",
        "ready": _engine_ready,
        "service": "local-anonymizer-engine",
        "error": _engine_error,
        "version": "2.0.0"
    }
    return {"status": "ok", "service": "local-anonymizer-engine", "version": "1.3.0"}

@app.get("/models")
def get_models_endpoint():
    try:
        from engine.anonymizer_core import SPACY_MODEL_MAP, get_installed_spacy_models
        installed = get_installed_spacy_models()
        available = [
            {"code": k, "name": SPACY_MODEL_MAP[k], "installed": k in installed}
            for k in SPACY_MODEL_MAP
        ]
        return {"models": available, "installed_languages": installed}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/models/install")
def install_model_endpoint(payload: InstallModelPayload):
    try:
        from engine.anonymizer_core import install_spacy_model
        engine = get_engine()
        success = install_spacy_model(payload.language)
        if success:
            engine.reload_analyzer()
            return {"status": "success", "language": payload.language}
        else:
            raise HTTPException(status_code=500, detail="Failed to download spaCy model")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze")
def analyze_endpoint(payload: AnalyzePayload):
    try:
        engine = get_engine()
        entities = engine.detect_entities(payload.text, payload.language, payload.categories)
        return {"entities": entities}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/anonymize")
def anonymize_endpoint(payload: AnonymizePayload):
    try:
        engine = get_engine()
        anonymized = engine.anonymize_text(payload.text, payload.mappings)
        return {"anonymized_text": anonymized}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/deanonymize")
def deanonymize_endpoint(payload: DeanonymizePayload):
    try:
        engine = get_engine()
        res = engine.deanonymize_text(payload.text, payload.mappings)
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def _send_windows_ctrl_shortcut(vk_key: int) -> bool:
    """Wait for user's modifier keys to release and send Ctrl+<key> via Windows SendInput."""
    if sys.platform != "win32":
        return False
    import ctypes
    from ctypes import wintypes
    import time

    user32 = ctypes.windll.user32
    VK_SHIFT = 0x10
    VK_CONTROL = 0x11
    VK_MENU = 0x12
    INPUT_KEYBOARD = 1
    KEYEVENTF_KEYUP = 0x0002

    # Wait up to 500ms for user's physical Ctrl / Alt / Shift from global shortcut to release
    deadline = time.time() + 0.50
    while time.time() < deadline:
        ctrl_down = user32.GetAsyncKeyState(VK_CONTROL) & 0x8000
        alt_down = user32.GetAsyncKeyState(VK_MENU) & 0x8000
        shift_down = user32.GetAsyncKeyState(VK_SHIFT) & 0x8000
        if not ctrl_down and not alt_down and not shift_down:
            break
        time.sleep(0.02)

    class KEYBDINPUT(ctypes.Structure):
        _fields_ = [
            ("wVk", wintypes.WORD),
            ("wScan", wintypes.WORD),
            ("dwFlags", wintypes.DWORD),
            ("time", wintypes.DWORD),
            ("dwExtraInfo", ctypes.POINTER(ctypes.c_ulong)),
        ]

    class MOUSEINPUT(ctypes.Structure):
        _fields_ = [
            ("dx", wintypes.LONG),
            ("dy", wintypes.LONG),
            ("mouseData", wintypes.DWORD),
            ("dwFlags", wintypes.DWORD),
            ("time", wintypes.DWORD),
            ("dwExtraInfo", ctypes.POINTER(ctypes.c_ulong)),
        ]

    class HARDWAREINPUT(ctypes.Structure):
        _fields_ = [
            ("uMsg", wintypes.DWORD),
            ("wParamL", wintypes.WORD),
            ("wParamH", wintypes.WORD),
        ]

    class INPUT_UNION(ctypes.Union):
        _fields_ = [("ki", KEYBDINPUT), ("mi", MOUSEINPUT), ("hi", HARDWAREINPUT)]

    class INPUT(ctypes.Structure):
        _fields_ = [("type", wintypes.DWORD), ("union", INPUT_UNION)]

    def make_key_input(vk: int, flags: int = 0) -> INPUT:
        scan = user32.MapVirtualKeyW(vk, 0)
        return INPUT(
            type=INPUT_KEYBOARD,
            union=INPUT_UNION(
                ki=KEYBDINPUT(wVk=vk, wScan=scan, dwFlags=flags, time=0, dwExtraInfo=None)
            ),
        )

    # Release any lingering Alt/Shift keys first, then send Ctrl down -> Key down -> Key up -> Ctrl up
    inputs = []
    for vk_mod in (0xA4, 0xA5, 0xA0, 0xA1):  # LMENU, RMENU, LSHIFT, RSHIFT
        if user32.GetAsyncKeyState(vk_mod) & 0x8000:
            inputs.append(make_key_input(vk_mod, KEYEVENTF_KEYUP))

    inputs.extend([
        make_key_input(VK_CONTROL, 0),
        make_key_input(vk_key, 0),
        make_key_input(vk_key, KEYEVENTF_KEYUP),
        make_key_input(VK_CONTROL, KEYEVENTF_KEYUP),
    ])

    arr = (INPUT * len(inputs))(*inputs)
    sent = user32.SendInput(len(inputs), arr, ctypes.sizeof(INPUT))
    return sent > 0

@app.post("/os/copy")
def os_copy_endpoint():
    try:
        ok = _send_windows_ctrl_shortcut(0x43)  # 'C'
        return {"ok": ok}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/os/paste")
def os_paste_endpoint():
    try:
        ok = _send_windows_ctrl_shortcut(0x56)  # 'V'
        return {"ok": ok}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    import argparse
    parser = argparse.ArgumentParser(description="PrivacyShield NLP Engine Server")
    parser.add_argument("--port", type=int, default=8765, help="Port to listen on (default 8765)")
    args, _ = parser.parse_known_args()

    print(f"[Engine] Starting server immediately on http://127.0.0.1:{args.port}...", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=args.port, log_level="info")
