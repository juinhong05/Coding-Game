package com.dailycoding.challenge.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BgDarker = Color(0xFF060F20)
val BgDark = Color(0xFF09162A)
val BgCard = Color(0xFF0C192C)
val NeonCyan = Color(0xFF65F5BC)
val NeonPurple = Color(0xFFB7A3FF)
val NeonPink = Color(0xFF8476EF)
val NeonAmber = Color(0xFFFFC674)
val NeonEmerald = Color(0xFF65F5BC)
val NeonRose = Color(0xFFFF8297)

val TextPrimary = Color(0xFFF3F4F6)
val TextSecondary = Color(0xFFC0CDE1)
val TextMuted = Color(0xFF9AAECB)

private val DarkColorScheme = darkColorScheme(
    primary = NeonCyan,
    secondary = NeonPurple,
    tertiary = NeonAmber,
    background = BgDarker,
    surface = BgDark,
    onPrimary = Color.Black,
    onSecondary = Color.Black,
    onBackground = TextPrimary,
    onSurface = TextPrimary
)

@Composable
fun SynapseTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkColorScheme,
        content = content
    )
}
