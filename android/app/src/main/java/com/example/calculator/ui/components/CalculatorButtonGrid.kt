package com.example.calculator.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Backspace
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

enum class CalculatorKeyRole {
    DIGIT,
    UTILITY,
    OPERATOR,
    EQUALS
}

sealed interface CalculatorKey {
    val label: String
    val role: CalculatorKeyRole
    val accessibleName: String

    data class Digit(val digit: Char) : CalculatorKey {
        override val label: String = digit.toString()
        override val role: CalculatorKeyRole = CalculatorKeyRole.DIGIT
        override val accessibleName: String = digit.toString()
    }

    data object Decimal : CalculatorKey {
        override val label: String = "."
        override val role: CalculatorKeyRole = CalculatorKeyRole.DIGIT
        override val accessibleName: String = "Decimal point"
    }

    data class Operator(val symbol: Char, override val accessibleName: String) : CalculatorKey {
        override val label: String = symbol.toString()
        override val role: CalculatorKeyRole = CalculatorKeyRole.OPERATOR
    }

    data object Clear : CalculatorKey {
        override val label: String = "C"
        override val role: CalculatorKeyRole = CalculatorKeyRole.UTILITY
        override val accessibleName: String = "Clear"
    }

    data object ToggleSign : CalculatorKey {
        override val label: String = "+/-"
        override val role: CalculatorKeyRole = CalculatorKeyRole.UTILITY
        override val accessibleName: String = "Toggle sign"
    }

    data object Percent : CalculatorKey {
        override val label: String = "%"
        override val role: CalculatorKeyRole = CalculatorKeyRole.UTILITY
        override val accessibleName: String = "Percent"
    }

    data object Backspace : CalculatorKey {
        override val label: String = "⌫"
        override val role: CalculatorKeyRole = CalculatorKeyRole.DIGIT
        override val accessibleName: String = "Backspace"
    }

    data object Equals : CalculatorKey {
        override val label: String = "="
        override val role: CalculatorKeyRole = CalculatorKeyRole.EQUALS
        override val accessibleName: String = "Equals"
    }
}

private val keypadRows: List<List<CalculatorKey>> = listOf(
    listOf(
        CalculatorKey.Clear,
        CalculatorKey.ToggleSign,
        CalculatorKey.Percent,
        CalculatorKey.Operator('÷', "Divide")
    ),
    listOf(
        CalculatorKey.Digit('7'),
        CalculatorKey.Digit('8'),
        CalculatorKey.Digit('9'),
        CalculatorKey.Operator('×', "Multiply")
    ),
    listOf(
        CalculatorKey.Digit('4'),
        CalculatorKey.Digit('5'),
        CalculatorKey.Digit('6'),
        CalculatorKey.Operator('-', "Subtract")
    ),
    listOf(
        CalculatorKey.Digit('1'),
        CalculatorKey.Digit('2'),
        CalculatorKey.Digit('3'),
        CalculatorKey.Operator('+', "Add")
    ),
    listOf(
        CalculatorKey.Digit('0'),
        CalculatorKey.Decimal,
        CalculatorKey.Backspace,
        CalculatorKey.Equals
    )
)

@Composable
fun CalculatorButtonGrid(
    onKeyClick: (CalculatorKey) -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        keypadRows.forEach { rowKeys ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                rowKeys.forEach { key ->
                    CalculatorButton(
                        key = key,
                        onClick = { onKeyClick(key) },
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                    )
                }
            }
        }
    }
}

@Composable
private fun CalculatorButton(
    key: CalculatorKey,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val (containerColor, contentColor) = keyColors(key.role)

    FilledTonalButton(
        onClick = onClick,
        modifier = modifier.semantics {
            contentDescription = key.accessibleName
        },
        shape = RoundedCornerShape(24.dp),
        colors = ButtonDefaults.filledTonalButtonColors(
            containerColor = containerColor,
            contentColor = contentColor
        ),
        contentPadding = PaddingValues(0.dp)
    ) {
        if (key is CalculatorKey.Backspace) {
            Icon(
                imageVector = Icons.AutoMirrored.Outlined.Backspace,
                contentDescription = key.accessibleName
            )
        } else {
            Text(
                text = key.label,
                fontSize = when (key.role) {
                    CalculatorKeyRole.OPERATOR, CalculatorKeyRole.EQUALS -> 28.sp
                    CalculatorKeyRole.UTILITY -> 21.sp
                    CalculatorKeyRole.DIGIT -> 25.sp
                },
                fontWeight = when (key.role) {
                    CalculatorKeyRole.EQUALS, CalculatorKeyRole.OPERATOR -> FontWeight.SemiBold
                    else -> FontWeight.Medium
                }
            )
        }
    }
}

@Composable
private fun keyColors(role: CalculatorKeyRole): Pair<Color, Color> = when (role) {
    CalculatorKeyRole.DIGIT ->
        MaterialTheme.colorScheme.surfaceContainerHigh to MaterialTheme.colorScheme.onSurface
    CalculatorKeyRole.UTILITY ->
        MaterialTheme.colorScheme.tertiaryContainer to MaterialTheme.colorScheme.onTertiaryContainer
    CalculatorKeyRole.OPERATOR ->
        MaterialTheme.colorScheme.secondaryContainer to MaterialTheme.colorScheme.onSecondaryContainer
    CalculatorKeyRole.EQUALS ->
        MaterialTheme.colorScheme.primary to MaterialTheme.colorScheme.onPrimary
}
