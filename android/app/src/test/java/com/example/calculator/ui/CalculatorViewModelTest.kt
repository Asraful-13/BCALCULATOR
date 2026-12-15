package com.example.calculator.ui

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CalculatorViewModelTest {

    @Test
    fun preventsLeadingZerosAndDoubleDecimalPoints() {
        val vm = CalculatorViewModel()
        vm.onDigit('0')
        vm.onDigit('0')
        assertEquals("0", vm.uiState.value.expression)

        vm.onDigit('5')
        assertEquals("5", vm.uiState.value.expression)

        vm.onDecimal()
        vm.onDecimal()
        vm.onDigit('2')
        vm.onDecimal()
        assertEquals("5.2", vm.uiState.value.expression)
    }

    @Test
    fun evaluatesPrecedenceAndUpdatesLivePreview() {
        val vm = CalculatorViewModel()
        vm.onDigit('2')
        vm.onOperator('+')
        vm.onDigit('3')
        vm.onOperator('×')
        vm.onDigit('4')

        assertEquals("2 + 3 × 4", vm.uiState.value.expression)
        assertEquals("14", vm.uiState.value.result)

        vm.onEquals()
        assertTrue(vm.uiState.value.justEvaluated)
        assertEquals("14", vm.uiState.value.result)
    }

    @Test
    fun toggleSignAndBackspaceBehaveCleanly() {
        val vm = CalculatorViewModel()
        vm.onDigit('4')
        vm.onDigit('2')
        vm.onToggleSign()
        assertEquals("-42", vm.uiState.value.expression)

        vm.onToggleSign()
        assertEquals("42", vm.uiState.value.expression)

        vm.onBackspace()
        assertEquals("4", vm.uiState.value.expression)

        vm.onClear()
        assertEquals("", vm.uiState.value.expression)
        assertEquals("0", vm.uiState.value.result)
    }

    @Test
    fun divisionByZeroSetsErrorStateAndClearsOnNextDigit() {
        val vm = CalculatorViewModel()
        vm.onDigit('8')
        vm.onOperator('÷')
        vm.onDigit('0')
        vm.onEquals()

        assertTrue(vm.uiState.value.isError)
        assertEquals("Cannot divide by zero", vm.uiState.value.result)

        vm.onDigit('9')
        assertFalse(vm.uiState.value.isError)
        assertEquals("9", vm.uiState.value.expression)
        assertEquals("9", vm.uiState.value.result)
    }
}
