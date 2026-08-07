import subprocess
print("Rebasing to fix conflicts if any...")
try:
    subprocess.run(["git", "pull", "--rebase", "origin", "main"], check=True)
except Exception as e:
    print(f"Error: {e}")
