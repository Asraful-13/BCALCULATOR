package com.example.calculator.domain

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ExpressionEvaluatorTest {

    private val evaluator = ExpressionEvaluator()

    @Test
    fun basicAdditionSubtractionMultiplicationDivision() {
        assertSuccess("12 + 8", "20")
        assertSuccess("15 - 9", "6")
        assertSuccess("7 × 6", "42")
        assertSuccess("84 ÷ 7", "12")
    }

    @Test
    fun respectsOperatorPrecedence() {
        assertSuccess("2 + 3 × 4", "14")
        assertSuccess("10 - 6 ÷ 2", "7")
        assertSuccess("2 × 3 + 4 × 5", "26")
        assertSuccess("18 ÷ 3 + 4 × 2 - 1", "13")
    }

    @Test
    fun avoidsFloatingPointErrorsWithBigDecimal() {
        assertSuccess("0.1 + 0.2", "0.3")
        assertSuccess("0.3 - 0.1", "0.2")
        assertSuccess("0.1 × 0.2", "0.02")
        assertSuccess("1.005 + 2.005", "3.01")
    }

    @Test
    fun handlesNegativeNumbersAndUnarySign() {
        assertSuccess("-5 + 3", "-2")
        assertSuccess("4 × -2", "-8")
        assertSuccess("-3 × -3", "9")
        assertSuccess("-2.5 + -1.5", "-4")
    }

    @Test
    fun handlesPercentageOperator() {
        assertSuccess("50%", "0.5")
        assertSuccess("200 × 10%", "20")
        assertSuccess("100 + 50%", "100.5")
    }

    @Test
    fun divisionByZeroReturnsDescriptiveError() {
        val direct = evaluator.evaluate("8 ÷ 0")
        assertTrue(direct is EvaluationResult.Error)
        assertEquals(
            ExpressionEvaluator.CANNOT_DIVIDE_BY_ZERO,
            (direct as EvaluationResult.Error).message
        )

        val nested = evaluator.evaluate("10 + 5 ÷ 0")
        assertTrue(nested is EvaluationResult.Error)
        assertEquals(
            ExpressionEvaluator.CANNOT_DIVIDE_BY_ZERO,
            (nested as EvaluationResult.Error).message
        )

        val decimalZero = evaluator.evaluate("9 ÷ 0.000")
        assertTrue(decimalZero is EvaluationResult.Error)
        assertEquals(
            ExpressionEvaluator.CANNOT_DIVIDE_BY_ZERO,
            (decimalZero as EvaluationResult.Error).message
        )
    }

    @Test
    fun stripsTrailingZerosAndNormalizesNegativeZero() {
        assertSuccess("5.00 + 2.00", "7")
        assertSuccess("-0 × 5", "0")
        assertSuccess("", "0")
    }

    private fun assertSuccess(expression: String, expected: String) {
        val result = evaluator.evaluate(expression)
        assertTrue("Expected success for '$expression' but got $result", result is EvaluationResult.Success)
        assertEquals(expected, (result as EvaluationResult.Success).formatted)
    }
}
