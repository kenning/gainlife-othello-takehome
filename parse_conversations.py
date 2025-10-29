#!/usr/bin/env python3
"""
Parse Claude Code conversation files (.jsonl) and extract user-visible messages
into readable text format.
"""

import json
import os
from pathlib import Path
from datetime import datetime


def parse_timestamp(timestamp_str):
    """Convert ISO timestamp to readable format for filename."""
    dt = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
    return dt.strftime('%Y%m%d_%H%M%S')


def extract_message_content(message_obj):
    """Extract visible text content from a message object."""
    if not isinstance(message_obj, dict):
        return None

    content = message_obj.get('content')
    if not content:
        return None

    # Handle string content
    if isinstance(content, str):
        return content

    # Handle list content (multiple parts)
    if isinstance(content, list):
        text_parts = []
        for item in content:
            if isinstance(item, dict):
                # Extract text type content, skip thinking and tool_use
                if item.get('type') == 'text':
                    text_parts.append(item.get('text', ''))
                # Skip 'thinking', 'tool_use', and 'tool_result' types

        return '\n'.join(text_parts) if text_parts else None

    return None


def process_jsonl_file(filepath):
    """Process a single .jsonl conversation file."""
    lines = []
    output_filename = None

    with open(filepath, 'r', encoding='utf-8') as f:
        for line_num, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue

            try:
                data = json.loads(line)

                # First line: extract timestamp for filename
                if line_num == 1 and data.get('type') == 'file-history-snapshot':
                    snapshot = data.get('snapshot', {})
                    timestamp = snapshot.get('timestamp')
                    if timestamp:
                        output_filename = f"conversation_{parse_timestamp(timestamp)}.txt"

                # Extract user and assistant messages
                msg_type = data.get('type')
                if msg_type in ('user', 'assistant'):
                    message = data.get('message', {})
                    role = message.get('role')
                    content = extract_message_content(message)

                    if content and content.strip():
                        lines.append((role, content.strip()))

            except json.JSONDecodeError as e:
                print(f"Warning: Failed to parse line {line_num} in {filepath}: {e}")
                continue

    return output_filename, lines


def format_conversation(lines):
    """Format conversation lines into readable text."""
    output = []

    for role, content in lines:
        if role == 'user':
            output.append(f"USER:\n{content}\n")
        elif role == 'assistant':
            output.append(f"ASSISTANT:\n{content}\n")
        output.append("-" * 80 + "\n")

    return '\n'.join(output)


def main():
    """Main function to process all .jsonl files in current directory."""
    current_dir = Path('.')
    jsonl_files = list(current_dir.glob('*.jsonl'))

    if not jsonl_files:
        print("No .jsonl files found in current directory.")
        return

    print(f"Found {len(jsonl_files)} .jsonl file(s) to process.")

    for jsonl_file in jsonl_files:
        print(f"\nProcessing: {jsonl_file.name}")

        try:
            output_filename, lines = process_jsonl_file(jsonl_file)

            if not output_filename:
                output_filename = f"conversation_{jsonl_file.stem}.txt"

            if not lines:
                print(f"  No messages found in {jsonl_file.name}")
                continue

            formatted_text = format_conversation(lines)

            with open(output_filename, 'w', encoding='utf-8') as f:
                f.write(formatted_text)

            print(f"  Created: {output_filename} ({len(lines)} messages)")

        except Exception as e:
            print(f"  Error processing {jsonl_file.name}: {e}")


if __name__ == '__main__':
    main()
