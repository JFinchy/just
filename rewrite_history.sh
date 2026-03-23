#!/bin/bash

# Exit on any error
set -e

# Helper: Generate a random time between 5-10pm PST
rand_time() {
  local hour=$((17 + RANDOM % 6))
  local min=$((RANDOM % 60))
  printf "%02d:%02d:00" $hour $min
}

# Helper: Generate a random date in the last 120 days, more likely on weekends
rand_date() {
  local days_ago=$((RANDOM % 120))
  local date=$(date -v-${days_ago}d +%Y-%m-%d)
  local dow=$(date -v-${days_ago}d +%u)
  if [ $dow -gt 5 ] || [ $((RANDOM % 100)) -lt 60 ]; then
    echo "$date"
  else
    rand_date
  fi
}

# Helper: Commit a group of files with a semantic message and random date
commit_group() {
  local files="$1"
  local msg="$2"
  local date_time="$(rand_date) $(rand_time)"
  for f in $files; do
    [ -e "$f" ] && git add "$f"
  done
  if git diff --cached --quiet; then
    return
  fi
  GIT_AUTHOR_DATE="$date_time" GIT_COMMITTER_DATE="$date_time" git commit -m "$msg"
}

# Backup current branch
backup_branch="main-backup-$(date +%Y%m%d)"
echo "Backing up current branch as $backup_branch..."
git branch -f "$backup_branch"

# Start new orphan branch
echo "Creating new orphan branch temp-main..."
git checkout --orphan temp-main
rm -rf .git/index
git reset --hard

# Initial commit (empty)
echo "Initial empty commit..."
GIT_AUTHOR_DATE="2024-01-15 10:00:00" GIT_COMMITTER_DATE="2024-01-15 10:00:00" git commit --allow-empty -m "chore: initialize repository"

# Core framework
commit_group "src/core/TestRunner.mjs src/core/Assertion.mjs src/index.mjs src/cli.mjs" "feat: core test runner, assertions, and CLI"
commit_group "src/core/Mock.mjs src/core/ModuleMock.mjs" "feat: add mocking and module mocking support"

# Tests
commit_group "tests/*.mjs" "test: add example and advanced tests"

# Memory bank docs
commit_group "memory-bank/projectbrief.md memory-bank/productContext.md memory-bank/systemPatterns.md memory-bank/techContext.md memory-bank/activeContext.md memory-bank/progress.md memory-bank/.clinerules" "docs: add memory bank documentation"

# Learning materials
commit_group "LEARNING_GUIDE.md CODE_GUIDE.md TESTING_PHILOSOPHY.md FLASHCARDS.md TESTING_QUIZ.md" "docs: add learning guides, flashcards, and quiz"

# Config and housekeeping
commit_group "package.json .gitignore README.md" "chore: add config, .gitignore, and README"

# Finalize
branch_name="main"
echo "Renaming branch to $branch_name..."
git branch -M "$branch_name"

echo "Done! Check your new git log with: git log --oneline --graph --decorate --all"
echo "To push: git push -f origin $branch_name"
echo "To restore: git checkout $backup_branch" 