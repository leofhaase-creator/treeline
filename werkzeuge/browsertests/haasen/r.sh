#!/bin/bash
curl -s --max-time ${T:-590} --data-binary @- localhost:${PORT:-9900}; echo
