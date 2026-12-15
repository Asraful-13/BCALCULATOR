package com.example.calculator.domain

import java.math.BigDecimal
import java.math.MathContext
import java.math.RoundingMode

sealed interface EvaluationResult {
    data class Success(val value: BigDecimal, val formatted: String) : EvaluationResult
    data class Error(val message: String) : EvaluationResult
}

enum class Operator(val symbol: Char, val precedence: Int) {
    ADD('+', 1),
    SUBTRACT('-', 1),
    MULTIPLY('×', 2),
    DIVIDE('÷', 2);

    companion object {
        fun fromChar(ch: Char): Operator? = when (ch) {
            '+' -> ADD
            '-', '−' -> SUBTRACT
            '×', '*' -> MULTIPLY
            '÷', '/' -> DIVIDE
            else -> null
        }
    }
}

private sealed interface Token {
    data class Number(val value: BigDecimal) : Token
    data class Op(val operator: Operator) : Token
    data object Percent : Token
}

/**
 * Pure Kotlin arithmetic expression evaluator using [BigDecimal] to avoid
 * IEEE-754 floating-point precision errors (e.g. 0.1 + 0.2 = 0.3).
 *
 * Supports standard operator precedence (%, ×/÷ before +/-), unary signs,
 * and explicit division-by-zero error reporting.
 */
class ExpressionEvaluator(
    private val mathContext: MathContext = MathContext(16, RoundingMode.HALF_UP)
) {

    fun evaluate(expression: String): EvaluationResult {
        val trimmed = expression.trim()
        if (trimmed.isEmpty()) {
            return EvaluationResult.Success(BigDecimal.ZERO, "0")
        }

        val tokens = tokenize(trimmed)
            ?: return EvaluationResult.Error("Invalid expression")

        return evaluateTokens(tokens)
    }

    /**
     * Evaluates an in-progress expression for live preview.
     * Drops a trailing binary operator if the user hasn't typed the next operand yet,
     * and suppresses incomplete-input errors during typing.
     */
    fun evaluatePreview(expression: String): String? {
        val trimmed = expression.trim()
        if (trimmed.isEmpty()) return "0"

        val cleaned = trimTrailingOperator(trimmed)
        if (cleaned.isEmpty()) return "0"

        return when (val result = evaluate(cleaned)) {
            is EvaluationResult.Success -> result.formatted
            is EvaluationResult.Error -> null
        }
    }

    private fun trimTrailingOperator(input: String): String {
        var end = input.length
        while (end > 0) {
            val ch = input[end - 1]
            if (ch.isWhitespace() || Operator.fromChar(ch) != null) {
                end--
            } else {
                break
            }
        }
        return input.substring(0, end)
    }

    private fun tokenize(input: String): List<Token>? {
        val tokens = mutableListOf<Token>()
        var index = 0

        while (index < input.length) {
            val ch = input[index]

            if (ch.isWhitespace()) {
                index++
                continue
            }

            if (ch == '%') {
                if (tokens.isEmpty()) return null
                val prev = tokens.last()
                if (prev !is Token.Number && prev !is Token.Percent) return null
                tokens.add(Token.Percent)
                index++
                continue
            }

            val isUnarySign = (ch == '-' || ch == '−' || ch == '+') &&
                (tokens.isEmpty() || tokens.last() is Token.Op)

            if (ch.isDigit() || ch == '.' || isUnarySign) {
                val start = index
                if (isUnarySign) {
                    index++
                    while (index < input.length && input[index].isWhitespace()) {
                        index++
                    }
                }

                val numStart = index
                var hasDigit = false
                var hasDot = false

                while (index < input.length) {
                    val c = input[index]
                    if (c.isDigit()) {
                        hasDigit = true
                        index++
                    } else if (c == '.' && !hasDot) {
                        hasDot = true
                        index++
                    } else {
                        break
                    }
                }

                if (!hasDigit) {
                    return null
                }

                val signPrefix = if (isUnarySign && (input[start] == '-' || input[start] == '−')) "-" else ""
                val numberText = signPrefix + input.substring(numStart, index)
                val decimal = numberText.toBigDecimalOrNull() ?: return null
                tokens.add(Token.Number(decimal))
                continue
            }

            val op = Operator.fromChar(ch) ?: return null
            if (tokens.isEmpty() || tokens.last() is Token.Op) {
                return null
            }
            tokens.add(Token.Op(op))
            index++
        }

        if (tokens.lastOrNull() is Token.Op) {
            return null
        }

        return tokens
    }

    private fun evaluateTokens(tokens: List<Token>): EvaluationResult {
        val values = ArrayDeque<BigDecimal>()
        val operators = ArrayDeque<Operator>()

        for (token in tokens) {
            when (token) {
                is Token.Number -> values.addLast(token.value)
                is Token.Percent -> {
                    if (values.isEmpty()) return EvaluationResult.Error("Invalid expression")
                    val operand = values.removeLast()
                    values.addLast(operand.divide(ONE_HUNDRED, mathContext))
                }
                is Token.Op -> {
                    while (operators.isNotEmpty() &&
                        operators.last().precedence >= token.operator.precedence
                    ) {
                        val error = applyTopOperator(values, operators.removeLast())
                        if (error != null) return error
                    }
                    operators.addLast(token.operator)
                }
            }
        }

        while (operators.isNotEmpty()) {
            val error = applyTopOperator(values, operators.removeLast())
            if (error != null) return error
        }

        if (values.size != 1) {
            return EvaluationResult.Error("Invalid expression")
        }

        val finalValue = values.single()
        return EvaluationResult.Success(finalValue, formatBigDecimal(finalValue))
    }

    private fun applyTopOperator(
        values: ArrayDeque<BigDecimal>,
        operator: Operator
    ): EvaluationResult.Error? {
        if (values.size < 2) {
            return EvaluationResult.Error("Invalid expression")
        }
        val right = values.removeLast()
        val left = values.removeLast()

        val result = when (operator) {
            Operator.ADD -> left.add(right, mathContext)
            Operator.SUBTRACT -> left.subtract(right, mathContext)
            Operator.MULTIPLY -> left.multiply(right, mathContext)
            Operator.DIVIDE -> {
                if (right.compareTo(BigDecimal.ZERO) == 0) {
                    return EvaluationResult.Error(CANNOT_DIVIDE_BY_ZERO)
                }
                left.divide(right, mathContext)
            }
        }

        values.addLast(result)
        return null
    }

    private fun formatBigDecimal(value: BigDecimal): String {
        if (value.compareTo(BigDecimal.ZERO) == 0) {
            return "0"
        }
        return value.stripTrailingZeros().toPlainString()
    }

    companion object {
        const val CANNOT_DIVIDE_BY_ZERO = "Cannot divide by zero"
        private val ONE_HUNDRED = BigDecimal("100")
    }
}
