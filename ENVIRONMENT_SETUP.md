# Environment Setup & Verification Report

## Verified Machine Environment
| Component | Status | Verified Details |
| :--- | :--- | :--- |
| **Java JDK** | Installed | OpenJDK `25.0.5.1` LTS (`Temurin-25.0.5.1+2-LTS`) at `C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot\bin` |
| **Java Compiler (`javac`)** | Installed | `javac 25.0.5.1` |
| **`JAVA_HOME`** | Not set in User Env | Set `$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot"` (or add in Windows System Environment Variables) if needed by external tools |
| **Node.js & npm** | Installed | Node `v24.19.0`, npm `11.17.0` |
| **Git** | Installed | `git version 2.56.1.windows.2` |
| **MySQL Server** | Installed & Running | `MySQL 8.0.46` (`MySQL80` Windows service Running on `127.0.0.1:3306`) |
| **MySQL Workbench** | Installed | `MySQL Workbench 8.0 CE` |
| **Maven / Maven Wrapper** | Wrapper Used | Global `mvn` not installed; project uses `backend/mvnw.cmd` (Maven Wrapper) |
| **Visual Studio Code** | Installed | Java Pack (`redhat.java`, `vscjava.vscode-java-pack`, `vscjava.vscode-java-debug`, `vscjava.vscode-java-test`, `vscjava.vscode-maven`), Python, Live Server installed |
| **Postman** | Not installed locally | APIs can be tested via Postman (desktop/web), VS Code REST Client, `curl`, or PowerShell `Invoke-RestMethod` |
| **Network & DNS** | Verified | `github.com` and `repo.maven.apache.org` reachable outside sandbox |
| **Disk Space (C:)** | Verified | ~116 GB free (`124,765,077,504` bytes free) |

## Recommended Additional VS Code Extensions
Run in PowerShell if you want IDE support for Spring Boot, React/ESLint, MySQL, and GitLens:
```powershell
code --install-extension vmware.vscode-boot-dev-pack
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension cweijan.vscode-mysql-client2
code --install-extension eamodio.gitlens
```

## Optional: Set `JAVA_HOME` Permanently on Windows
```powershell
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot", "User")
```

## Local Environment Variables (`.env`)
Copy `.env.example` to `.env` in the project root and populate `DB_PASSWORD` and a strong `JWT_SECRET`. Never commit `.env` to Git.
