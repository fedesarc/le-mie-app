#!/bin/bash
timeout ${T:-280} "$@" 2>&1 | grep -v "accounts\|agent-proxy\|Allowed\|If a host\|Use the Read\|404 (Not" | cut -c1-600 | head -60
