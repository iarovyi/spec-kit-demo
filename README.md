# spec-kit-demo

Demo of [spec kit](https://github.com/github/spec-kit)

1. Init spec kit in existing git repository
```
specify init . --no-git
```
2. Check spec kit dependencies
```
specify check
```
3. Fill constitution
```
/speckit.constitution Fill constitution for a static website based on the template
```
4. Create baseline specification
```
/speckit.specity I want to build a website for my personal time management that follows ideas of Steve Jobs time management. All work can be categorized as noice or signal. Everyday there should be no more then 3 tasks of type signal because it represent most critical work that I should focus on. All other work is categorized as noise. Website should allow to manage work, categorize it, view signals. I should also be able to manage a list of impediments and goals.
```
It creates two files:
 - `spec.md` with user scenarios, edge cases, requirements, success criteria
 - `requirements.md` with content quality, requirements completeness, feature readiness, validation summary

5. Create plan
```
/speckit.plan I plan to use next.js.
```
It updates `copilot-instructions.md` with guidelines and creates few files:
 - `plan.md` with stack, project structure, code structure
 - `quickstart.md` with starting steps
 - `research.md` with reseacht on tooling and approaches
 - `data-model.md` with entities
 - `internal-api.md`

6. Create tasks
```
/speckit.tasks break this down to tasks
```
It creates `tasks.md` file

7. Implement
```
/speckit.implement implement the tasks for this project and update the task list as you go
```

