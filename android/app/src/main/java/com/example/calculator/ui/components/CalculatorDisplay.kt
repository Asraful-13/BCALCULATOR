package com.example.calculator.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.calculator.ui.CalculatorUiState

@Composable
fun CalculatorDisplay(
    uiState: CalculatorUiState,
    modifier: Modifier = Modifier
) {
    val expressionScrollState = rememberScrollState()
    val resultScrollState = rememberScrollState()

    LaunchedEffect(uiState.expression) {
        expressionScrollState.scrollTo(expressionScrollState.maxValue)
    }

    LaunchedEffect(uiState.result) {
        resultScrollState.scrollTo(resultScrollState.maxValue)
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(28.dp))
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .padding(horizontal = 24.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.Bottom,
        horizontalAlignment = Alignment.End
    ) {
        // Current expression on top
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(expressionScrollState),
            contentAlignment = Alignment.CenterEnd
        ) {
            Text(
                text = uiState.expression.ifEmpty { " " },
                style = MaterialTheme.typography.headlineMedium.copy(
                    fontSize = computeExpressionFontSize(uiState.expression.length),
                    fontFeatureSettings = "tnum"
                ),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                softWrap = false,
                textAlign = TextAlign.End,
                modifier = Modifier.semantics {
                    contentDescription = "Expression: ${uiState.expression.ifEmpty { "empty" }}"
                }
            )
        }

        // Result below in a larger font
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 12.dp)
                .horizontalScroll(resultScrollState),
            contentAlignment = Alignment.CenterEnd
        ) {
            Text(
                text = uiState.result,
                style = MaterialTheme.typography.displayLarge.copy(
                    fontSize = computeResultFontSize(uiState.result, uiState.isError),
                    fontWeight = if (uiState.justEvaluated) FontWeight.SemiBold else FontWeight.Normal,
                    fontFeatureSettings = "tnum"
                ),
                color = if (uiState.isError) {
                    MaterialTheme.colorScheme.error
                } else if (uiState.justEvaluated) {
                    MaterialTheme.colorScheme.onSurface
                } else {
                    MaterialTheme.colorScheme.onSurface.copy(alpha = 0.78f)
                },
                maxLines = 1,
                softWrap = false,
                textAlign = TextAlign.End,
                modifier = Modifier.semantics {
                    contentDescription = "Result: ${uiState.result}"
                }
            )
        }
    }
}

private fun computeExpressionFontSize(length: Int): TextUnit = when {
    length <= 12 -> 28.sp
    length <= 18 -> 24.sp
    length <= 24 -> 20.sp
    else -> 18.sp
}

private fun computeResultFontSize(text: String, isError: Boolean): TextUnit {
    if (isError) return 26.sp
    return when {
        text.length <= 7 -> 56.sp
        text.length <= 10 -> 44.sp
        text.length <= 14 -> 36.sp
        else -> 28.sp
    }
}
