import os
import sys

# Make the backend package importable from the project root on Vercel
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from main import app  # noqa: E402,F401  (Vercel looks for `app`)
