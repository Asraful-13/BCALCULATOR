import settingsGradle from '../../android/settings.gradle.kts?raw';
import rootBuildGradle from '../../android/build.gradle.kts?raw';
import libsVersionsToml from '../../android/gradle/libs.versions.toml?raw';
import gradleProperties from '../../android/gradle.properties?raw';
import appBuildGradle from '../../android/app/build.gradle.kts?raw';
import androidManifest from '../../android/app/src/main/AndroidManifest.xml?raw';
import stringsXml from '../../android/app/src/main/res/values/strings.xml?raw';
import themesXml from '../../android/app/src/main/res/values/themes.xml?raw';
import mainActivity from '../../android/app/src/main/java/com/example/calculator/MainActivity.kt?raw';
import expressionEvaluator from '../../android/app/src/main/java/com/example/calculator/domain/ExpressionEvaluator.kt?raw';
import calculatorUiState from '../../android/app/src/main/java/com/example/calculator/ui/CalculatorUiState.kt?raw';
import calculatorViewModel from '../../android/app/src/main/java/com/example/calculator/ui/CalculatorViewModel.kt?raw';
import calculatorScreen from '../../android/app/src/main/java/com/example/calculator/ui/CalculatorScreen.kt?raw';
import calculatorDisplay from '../../android/app/src/main/java/com/example/calculator/ui/components/CalculatorDisplay.kt?raw';
import calculatorButtonGrid from '../../android/app/src/main/java/com/example/calculator/ui/components/CalculatorButtonGrid.kt?raw';
import themeColor from '../../android/app/src/main/java/com/example/calculator/ui/theme/Color.kt?raw';
import themeType from '../../android/app/src/main/java/com/example/calculator/ui/theme/Type.kt?raw';
import themeKt from '../../android/app/src/main/java/com/example/calculator/ui/theme/Theme.kt?raw';
import expressionEvaluatorTest from '../../android/app/src/test/java/com/example/calculator/domain/ExpressionEvaluatorTest.kt?raw';
import calculatorViewModelTest from '../../android/app/src/test/java/com/example/calculator/ui/CalculatorViewModelTest.kt?raw';
import androidReadme from '../../android/README.md?raw';

export type ProjectCategory =
  | 'Gradle & Manifest'
  | 'Domain & ViewModel'
  | 'Compose UI & Theme'
  | 'Resources'
  | 'Unit Tests';

export interface AndroidProjectFile {
  id: string;
  name: string;
  path: string;
  category: ProjectCategory;
  language: 'kotlin' | 'toml' | 'xml' | 'properties' | 'markdown';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    id: 'evaluator',
    name: 'ExpressionEvaluator.kt',
    path: 'app/src/main/java/com/example/calculator/domain/ExpressionEvaluator.kt',
    category: 'Domain & ViewModel',
    language: 'kotlin',
    summary: 'Pure-Kotlin BigDecimal shunting-yard evaluator with precedence and division-by-zero handling.',
    content: expressionEvaluator,
  },
  {
    id: 'viewmodel',
    name: 'CalculatorViewModel.kt',
    path: 'app/src/main/java/com/example/calculator/ui/CalculatorViewModel.kt',
    category: 'Domain & ViewModel',
    language: 'kotlin',
    summary: 'Holds StateFlow<CalculatorUiState> across rotation and validates leading zeros, decimals, and sign.',
    content: calculatorViewModel,
  },
  {
    id: 'uistate',
    name: 'CalculatorUiState.kt',
    path: 'app/src/main/java/com/example/calculator/ui/CalculatorUiState.kt',
    category: 'Domain & ViewModel',
    language: 'kotlin',
    summary: 'Immutable UI state model for expression, result, error, and evaluation flags.',
    content: calculatorUiState,
  },
  {
    id: 'screen',
    name: 'CalculatorScreen.kt',
    path: 'app/src/main/java/com/example/calculator/ui/CalculatorScreen.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: 'Material 3 Scaffold connecting CalculatorViewModel to display and keypad composables.',
    content: calculatorScreen,
  },
  {
    id: 'display',
    name: 'CalculatorDisplay.kt',
    path: 'app/src/main/java/com/example/calculator/ui/components/CalculatorDisplay.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: 'Top expression + larger bottom result with auto-shrinking type and horizontal scroll.',
    content: calculatorDisplay,
  },
  {
    id: 'grid',
    name: 'CalculatorButtonGrid.kt',
    path: 'app/src/main/java/com/example/calculator/ui/components/CalculatorButtonGrid.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: '4-column Material 3 tonal button grid with distinct digit, operator, utility, and equals styles.',
    content: calculatorButtonGrid,
  },
  {
    id: 'mainactivity',
    name: 'MainActivity.kt',
    path: 'app/src/main/java/com/example/calculator/MainActivity.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: 'Edge-to-edge ComponentActivity hosting CalculatorTheme and CalculatorScreen.',
    content: mainActivity,
  },
  {
    id: 'theme',
    name: 'Theme.kt',
    path: 'app/src/main/java/com/example/calculator/ui/theme/Theme.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: 'Material 3 Light/Dark theme following system setting with dynamic color on Android 12+.',
    content: themeKt,
  },
  {
    id: 'color',
    name: 'Color.kt',
    path: 'app/src/main/java/com/example/calculator/ui/theme/Color.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: 'Light and dark Material 3 tonal color tokens.',
    content: themeColor,
  },
  {
    id: 'type',
    name: 'Type.kt',
    path: 'app/src/main/java/com/example/calculator/ui/theme/Type.kt',
    category: 'Compose UI & Theme',
    language: 'kotlin',
    summary: 'Material 3 typography scale for calculator display and keypad labels.',
    content: themeType,
  },
  {
    id: 'evaluatortest',
    name: 'ExpressionEvaluatorTest.kt',
    path: 'app/src/test/java/com/example/calculator/domain/ExpressionEvaluatorTest.kt',
    category: 'Unit Tests',
    language: 'kotlin',
    summary: 'JUnit 4 unit tests verifying operator precedence, BigDecimal precision, and division by zero.',
    content: expressionEvaluatorTest,
  },
  {
    id: 'viewmodeltest',
    name: 'CalculatorViewModelTest.kt',
    path: 'app/src/test/java/com/example/calculator/ui/CalculatorViewModelTest.kt',
    category: 'Unit Tests',
    language: 'kotlin',
    summary: 'JUnit 4 unit tests for input edge cases, sign toggle, backspace, and error recovery.',
    content: calculatorViewModelTest,
  },
  {
    id: 'appgradle',
    name: 'app/build.gradle.kts',
    path: 'app/build.gradle.kts',
    category: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'App module configuration with minSdk 24, targetSdk 35, Compose Material 3, and ViewModel.',
    content: appBuildGradle,
  },
  {
    id: 'manifest',
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    category: 'Gradle & Manifest',
    language: 'xml',
    summary: 'App manifest preserving ViewModel state naturally across configuration changes.',
    content: androidManifest,
  },
  {
    id: 'rootgradle',
    name: 'build.gradle.kts',
    path: 'build.gradle.kts',
    category: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'Root Gradle build plugin declarations.',
    content: rootBuildGradle,
  },
  {
    id: 'settingsgradle',
    name: 'settings.gradle.kts',
    path: 'settings.gradle.kts',
    category: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'Gradle repositories and :app module registration.',
    content: settingsGradle,
  },
  {
    id: 'versioncatalog',
    name: 'libs.versions.toml',
    path: 'gradle/libs.versions.toml',
    category: 'Gradle & Manifest',
    language: 'toml',
    summary: 'Centralized Gradle version catalog for Kotlin, Compose BOM, Material 3, and JUnit.',
    content: libsVersionsToml,
  },
  {
    id: 'gradleprops',
    name: 'gradle.properties',
    path: 'gradle.properties',
    category: 'Gradle & Manifest',
    language: 'properties',
    summary: 'Gradle JVM and AndroidX build flags.',
    content: gradleProperties,
  },
  {
    id: 'strings',
    name: 'strings.xml',
    path: 'app/src/main/res/values/strings.xml',
    category: 'Resources',
    language: 'xml',
    summary: 'Application display name string resource.',
    content: stringsXml,
  },
  {
    id: 'themes',
    name: 'themes.xml',
    path: 'app/src/main/res/values/themes.xml',
    category: 'Resources',
    language: 'xml',
    summary: 'Base platform NoActionBar theme for edge-to-edge Compose rendering.',
    content: themesXml,
  },
  {
    id: 'readme',
    name: 'README.md',
    path: 'README.md',
    category: 'Resources',
    language: 'markdown',
    summary: 'Android Studio setup, Gradle sync, unit testing, and device launch guide.',
    content: androidReadme,
  },
];
