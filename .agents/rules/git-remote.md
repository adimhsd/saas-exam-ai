## Git Repository & Push Rules (Always-On)

- **Target repository**: All commits and pushes for this project MUST go exclusively to `git@github.com:adimhsd/exam.adi-muhamad.my.id.git` (`https://github.com/adimhsd/exam.adi-muhamad.my.id.git`).
- **Protected legacy repository**: NEVER modify, push to, or change remotes back to `adimhsd/exam-ai-system` (`git@github.com:adimhsd/exam-ai-system.git` / `https://github.com/adimhsd/exam-ai-system`). That repository is kept frozen as a rollback baseline.
- Before running any `git push`, verify `git remote -v` points to `adimhsd/exam.adi-muhamad.my.id.git`.
