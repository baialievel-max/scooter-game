#!/bin/bash
# Serves the scooter guide + game on port 8080 (no-cache so updates appear immediately)
tmux has-session -t site 2>/dev/null || tmux new-session -d -s site "python3 -I /home/agent/tools/server/serve.py"
