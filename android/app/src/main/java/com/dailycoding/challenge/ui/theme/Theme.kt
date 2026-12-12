package com.dailycoding.challenge.ui.theme

import androidx.compose.material3.lightColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BgDarker = Color(0xFFF2F2FF)
val BgDark = Color(0xFFFFFFFF)
val BgCard = Color(0xFFFFFFFF)
val NeonCyan = Color(0xFF6523CE)
val NeonPurple = Color(0xFF7027CE)
val NeonPink = Color(0xFFA32AAF)
val NeonAmber = Color(0xFF995200)
val NeonEmerald = Color(0xFF067655)
val NeonRose = Color(0xFFBF2949)

val TextPrimary = Color(0xFF191744)
val TextSecondary = Color(0xFF37385E)
val TextMuted = Color(0xFF5B5E80)

private val QuestColors = lightColorScheme(
    primary = NeonCyan,
    secondary = NeonPurple,
    tertiary = NeonAmber,
    background = BgDarker,
    surface = BgDark,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = TextPrimary,
    onSurface = TextPrimary
)

@Composable
fun SynapseTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = QuestColors,
        content = content
    )
}
