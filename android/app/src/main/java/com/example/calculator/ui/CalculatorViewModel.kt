package com.example.calculator.ui

import androidx.lifecycle.ViewModel
import com.example.calculator.domain.EvaluationResult
import com.example.calculator.domain.ExpressionEvaluator
import com.example.calculator.domain.Operator
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

class CalculatorViewModel(
    private val evaluator: ExpressionEvaluator = ExpressionEvaluator()
) : ViewModel() {

    private val _uiState = MutableStateFlow(CalculatorUiState())
    val uiState: StateFlow<CalculatorUiState> = _uiState.asStateFlow()

    fun onDigit(digit: Char) {
        require(digit in '0'..'9') { "Expected a digit 0..9, got $digit" }

        _uiState.update { state ->
            val baseExpression = if (state.justEvaluated || state.isError) "" else state.expression
            val updatedExpression = appendDigitToExpression(baseExpression, digit)
            buildPreviewState(updatedExpression)
        }
    }

    fun onDecimal() {
        _uiState.update { state ->
            val baseExpression = if (state.justEvaluated || state.isError) "" else state.expression
            if (baseExpression.endsWith("%")) {
                return@update state
            }

            val currentNumber = extractTrailingNumber(baseExpression)
            if (currentNumber.contains('.')) {
                return@update state
            }

            val updatedExpression = if (currentNumber.isEmpty()) {
                "${baseExpression}0."
            } else {
                "$baseExpression."
            }
            buildPreviewState(updatedExpression)
        }
    }

    fun onOperator(symbol: Char) {
        _uiState.update { state ->
            if (state.isError) {
                return@update state
            }

            val baseExpression = when {
                state.justEvaluated -> state.result
                state.expression.isEmpty() -> "0"
                else -> state.expression
            }

            val trimmed = baseExpression.trimEnd()
            val updatedExpression = if (trimmed.isNotEmpty() && Operator.fromChar(trimmed.last()) != null) {
                val withoutLastOp = trimmed.dropLast(1).trimEnd()
                "$withoutLastOp $symbol "
            } else {
                "$trimmed $symbol "
            }

            buildPreviewState(updatedExpression)
        }
    }

    fun onPercent() {
        _uiState.update { state ->
            if (state.isError) {
                return@update state
            }

            val baseExpression = if (state.justEvaluated) state.result else state.expression
            if (baseExpression.isEmpty()) {
                return@update state
            }

            val trimmed = baseExpression.trimEnd()
            if (trimmed.isEmpty() || Operator.fromChar(trimmed.last()) != null || trimmed.last() == '.') {
                return@update state
            }

            val updatedExpression = "$trimmed%"
            buildPreviewState(updatedExpression)
        }
    }

    fun onToggleSign() {
        _uiState.update { state ->
            if (state.isError) {
                return@update state
            }

            if (state.justEvaluated) {
                val current = state.result
                if (current == "0" || current.isEmpty()) return@update state
                val toggled = if (current.startsWith("-")) current.drop(1) else "-$current"
                return@update buildPreviewState(toggled)
            }

            val expr = state.expression
            if (expr.isEmpty() || expr.endsWith(" ")) {
                return@update state
            }

            val lastSpaceIndex = expr.lastIndexOf(' ')
            val prefix = if (lastSpaceIndex >= 0) expr.substring(0, lastSpaceIndex + 1) else ""
            val token = if (lastSpaceIndex >= 0) expr.substring(lastSpaceIndex + 1) else expr

            if (token.isEmpty() || token == "0" || token == "0.") {
                return@update state
            }

            val toggledToken = if (token.startsWith("-")) token.drop(1) else "-$token"
            buildPreviewState(prefix + toggledToken)
        }
    }

    fun onClear() {
        _uiState.value = CalculatorUiState()
    }

    fun onBackspace() {
        _uiState.update { state ->
            if (state.isError) {
                return@update CalculatorUiState()
            }

            val expr = state.expression
            if (expr.isEmpty()) {
                return@update CalculatorUiState()
            }

            val updatedExpression = when {
                expr.endsWith(" ") -> {
                    // Remove trailing " <op> "
                    val withoutTrailingSpace = expr.dropLast(1)
                    if (withoutTrailingSpace.isNotEmpty() && Operator.fromChar(withoutTrailingSpace.last()) != null) {
                        withoutTrailingSpace.dropLast(1).trimEnd()
                    } else {
                        withoutTrailingSpace
                    }
                }
                else -> {
                    val dropped = expr.dropLast(1)
                    // Clean up dangling unary minus such as "2 + -" or "-"
                    if (dropped == "-" || dropped.endsWith(" -")) {
                        dropped.dropLast(1)
                    } else {
                        dropped
                    }
                }
            }

            buildPreviewState(updatedExpression)
        }
    }

    fun onEquals() {
        _uiState.update { state ->
            if (state.isError) {
                return@update state
            }

            val expr = state.expression.trim()
            if (expr.isEmpty()) {
                return@update CalculatorUiState(expression = "", result = "0", justEvaluated = true)
            }

            // If user hits '=' with a trailing operator, trim it cleanly before evaluating
            val cleanExpr = if (Operator.fromChar(expr.last()) != null) {
                expr.dropLast(1).trimEnd()
            } else {
                expr
            }

            when (val eval = evaluator.evaluate(cleanExpr)) {
                is EvaluationResult.Success -> CalculatorUiState(
                    expression = cleanExpr,
                    result = eval.formatted,
                    isError = false,
                    justEvaluated = true
                )
                is EvaluationResult.Error -> CalculatorUiState(
                    expression = cleanExpr,
                    result = eval.message,
                    isError = true,
                    justEvaluated = true
                )
            }
        }
    }

    private fun appendDigitToExpression(expression: String, digit: Char): String {
        if (expression.endsWith("%")) {
            return expression
        }

        val currentNumber = extractTrailingNumber(expression)
        val prefix = expression.dropLast(currentNumber.length)

        val updatedNumber = when (currentNumber) {
            "0" -> digit.toString()
            "-0" -> "-$digit"
            else -> currentNumber + digit
        }

        return prefix + updatedNumber
    }

    private fun extractTrailingNumber(expression: String): String {
        if (expression.isEmpty() || expression.endsWith(" ")) return ""
        val lastSpaceIndex = expression.lastIndexOf(' ')
        return if (lastSpaceIndex >= 0) {
            expression.substring(lastSpaceIndex + 1)
        } else {
            expression
        }
    }

    private fun buildPreviewState(expression: String): CalculatorUiState {
        val preview = evaluator.evaluatePreview(expression)
        return CalculatorUiState(
            expression = expression,
            result = preview ?: _uiState.value.result,
            isError = false,
            justEvaluated = false
        )
    }
}
