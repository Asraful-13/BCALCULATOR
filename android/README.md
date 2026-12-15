# Compose Calculator (Android · Kotlin · Material 3)

A clean, Material 3 Android calculator built with Kotlin, Jetpack Compose, `ViewModel` + `StateFlow`, and `BigDecimal` arithmetic (`minSdk = 24`).

## Project Structure

- `settings.gradle.kts` / `build.gradle.kts` / `gradle/libs.versions.toml` — Gradle & dependency catalog
- `app/build.gradle.kts` — App module configuration (`minSdk 24`, `targetSdk 35`, Compose Material 3)
- `app/src/main/AndroidManifest.xml` — Application manifest
- `app/src/main/java/com/example/calculator/MainActivity.kt` — Edge-to-edge host activity
- `app/src/main/java/com/example/calculator/domain/ExpressionEvaluator.kt` — Pure-Kotlin `BigDecimal` shunting-yard evaluator
- `app/src/main/java/com/example/calculator/ui/CalculatorUiState.kt` — Immutable UI state
- `app/src/main/java/com/example/calculator/ui/CalculatorViewModel.kt` — Input handling & state preservation across rotation
- `app/src/main/java/com/example/calculator/ui/CalculatorScreen.kt` — Portrait-ready Material 3 screen layout
- `app/src/main/java/com/example/calculator/ui/components/CalculatorDisplay.kt` — Auto-shrinking, horizontally scrollable expression + result display
- `app/src/main/java/com/example/calculator/ui/components/CalculatorButtonGrid.kt` — 4-column Material 3 keypad
- `app/src/main/java/com/example/calculator/ui/theme/` — Material 3 Light/Dark & Dynamic Color theme
- `app/src/test/java/com/example/calculator/` — JUnit 4 unit tests for `ExpressionEvaluator` and `CalculatorViewModel`

## Build & Run in Android Studio

1. Open **Android Studio** (Ladybug or newer) and select **File → Open**, then choose the `android/` directory.
2. Wait for **Gradle Sync** to finish downloading dependencies (JDK 17+ configured automatically).
3. Run unit tests: right-click `app/src/test/java` → **Run 'Tests in ...'**, or run `./gradlew test` in the Android Studio terminal.
4. Select a Pixel emulator (API 24+) or physical Android device and click **Run** (`Shift + F10`).
