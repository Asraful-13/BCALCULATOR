package com.example.calculator.ui

import android.content.res.Configuration
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.calculator.ui.components.CalculatorButtonGrid
import com.example.calculator.ui.components.CalculatorDisplay
import com.example.calculator.ui.components.CalculatorKey
import com.example.calculator.ui.theme.CalculatorTheme

@Composable
fun CalculatorScreen(
    viewModel: CalculatorViewModel = viewModel(),
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsState()

    CalculatorScreenContent(
        uiState = uiState,
        onKeyClick = { key ->
            when (key) {
                is CalculatorKey.Digit -> viewModel.onDigit(key.digit)
                CalculatorKey.Decimal -> viewModel.onDecimal()
                is CalculatorKey.Operator -> viewModel.onOperator(key.symbol)
                CalculatorKey.Clear -> viewModel.onClear()
                CalculatorKey.ToggleSign -> viewModel.onToggleSign()
                CalculatorKey.Percent -> viewModel.onPercent()
                CalculatorKey.Backspace -> viewModel.onBackspace()
                CalculatorKey.Equals -> viewModel.onEquals()
            }
        },
        modifier = modifier
    )
}

@Composable
fun CalculatorScreenContent(
    uiState: CalculatorUiState,
    onKeyClick: (CalculatorKey) -> Unit,
    modifier: Modifier = Modifier
) {
    val isLandscape = LocalConfiguration.current.orientation == Configuration.ORIENTATION_LANDSCAPE

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = WindowInsets.safeDrawing
    ) { innerPadding ->
        if (isLandscape) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                CalculatorDisplay(
                    uiState = uiState,
                    modifier = Modifier
                        .weight(0.42f)
                        .fillMaxHeight()
                )

                CalculatorButtonGrid(
                    onKeyClick = onKeyClick,
                    modifier = Modifier
                        .weight(0.58f)
                        .fillMaxHeight()
                )
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(horizontal = 16.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                CalculatorDisplay(
                    uiState = uiState,
                    modifier = Modifier.weight(0.36f)
                )

                CalculatorButtonGrid(
                    onKeyClick = onKeyClick,
                    modifier = Modifier.weight(0.64f)
                )
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun CalculatorScreenLightPreview() {
    CalculatorTheme(darkTheme = false, dynamicColor = false) {
        CalculatorScreenContent(
            uiState = CalculatorUiState(
                expression = "2 + 3 × 4",
                result = "14",
                justEvaluated = true
            ),
            onKeyClick = {}
        )
    }
}

@Preview(showBackground = true)
@Composable
private fun CalculatorScreenDarkPreview() {
    CalculatorTheme(darkTheme = true, dynamicColor = false) {
        CalculatorScreenContent(
            uiState = CalculatorUiState(
                expression = "8 ÷ 0",
                result = "Cannot divide by zero",
                isError = true,
                justEvaluated = true
            ),
            onKeyClick = {}
        )
    }
}
