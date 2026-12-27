@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Maven2 Start Up Batch script
@REM
@REM Required ENV vars:
@REM JAVA_HOME - location of a JDK home dir
@REM
@REM Optional ENV vars
@REM MAVEN_OPTS - parameters passed to the Java VM when running Maven
@REM     e.g. to debug Maven itself, use
@REM       MAVEN_OPTS=-Xdebug -Xrunjdwp:transport=dt_socket,server=y,suspend=n,address=8000
@REM MAVEN_SKIP_RC - flag to disable loading of mavenrc files
@REM ----------------------------------------------------------------------------

@REM Begin of all comments
@setlocal

@REM set %HOME% to equivalent of %USERPROFILE%
@if "%HOME%"=="" (set "HOME=%HOMEDRIVE%%HOMEPATH%")

@REM Get the fully qualified path to this script.
@set DIRNAME=%~dp0
@if "%DIRNAME%"=="" set DIRNAME=.
@set APP_BASE_NAME=%~n0
@set APP_HOME=%DIRNAME%

@REM Resolve any "." and ".." in APP_HOME to make it shorter.
@for %%i in ("%APP_HOME%") do @set APP_HOME=%%~fi

@REM Add default JVM options here. You can also use JAVA_OPTS and MAVEN_OPTS to pass JVM options to this script.
@set DEFAULT_JVM_OPTS=

@REM Execute Maven.
@if "%OS%"=="Windows_NT" (
  @set "JAVA_EXE=java.exe"
) else (
  @set "JAVA_EXE=java"
)

@if defined JAVA_HOME (
  @set "JAVACMD=%JAVA_HOME%\bin\%JAVA_EXE%"
) else (
  @set "JAVACMD=%JAVA_EXE%"
)

@if not exist "%JAVACMD%" (
  @echo Error: JAVA_HOME is not defined correctly. >&2
  @echo We cannot execute %JAVACMD% >&2
  @exit /b 1
)

@if "%MAVEN_SKIP_RC%"=="" (
  @if exist "%USERPROFILE%\.mavenrc" (
    @call "%USERPROFILE%\.mavenrc"
  )
)

@set CLASSPATH=%APP_HOME%\.mvn\wrapper\maven-wrapper.jar

@REM Execute Maven Wrapper
@set WRAPPER_DIR=%APP_HOME%
@if "%WRAPPER_DIR:~-1%"=="\" set "WRAPPER_DIR=%WRAPPER_DIR:~0,-1%"

@if not defined MAVEN_OPTS (
  @set MAVEN_OPTS=
)

"%JAVACMD%" %DEFAULT_JVM_OPTS% %MAVEN_OPTS% -classpath "%CLASSPATH%" -Dmaven.multiModuleProjectDirectory="%WRAPPER_DIR%" org.apache.maven.wrapper.MavenWrapperMain %*
@REM End of all comments