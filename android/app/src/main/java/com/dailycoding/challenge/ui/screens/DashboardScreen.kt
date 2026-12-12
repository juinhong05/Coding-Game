package com.dailycoding.challenge.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextOverflow
import com.dailycoding.challenge.R
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dailycoding.challenge.data.model.Challenge
import com.dailycoding.challenge.data.model.User
import com.dailycoding.challenge.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    user: User,
    challenge: Challenge,
    onStartChallenge: () -> Unit,
    onLanguageSelected: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val languageProgress = user.completedChallenges.forLanguage(user.preferredLanguage)
    val isCompletedToday = challenge.id in languageProgress
    val level = (languageProgress.size + 1).coerceAtMost(200)
    val start = (level - 1) / 5 * 5 + 1
    val topics = listOf("Printing", "Variables", "Swapping", "Conditions", "Loops",
        "Indexing", "Sums", "Strings", "Logic", "Functions")
    val days = user.lastCompletedDate?.let {
        runCatching { ChronoUnit.DAYS.between(LocalDate.parse(it), LocalDate.now()) }.getOrNull()
    } ?: 0L
    val recovering = days < 3 && (days == 2L || user.recoveryLevelPasses > 0)
    val streak = if (days >= 3) 0 else user.streak
    val frame = RoundedCornerShape(18.dp)

    Column(
        modifier.fillMaxSize().background(BgDarker).verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("</>", color = NeonCyan, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 22.sp)
            Text("Synapse", color = TextPrimary, fontSize = 23.sp, fontWeight = FontWeight.ExtraBold)
            Text(user.nickname, Modifier.weight(1f), color = TextSecondary, textAlign = TextAlign.End,
                maxLines = 1, overflow = TextOverflow.Ellipsis, fontSize = 13.sp)
        }
        Row {
            Text("Coding ", fontSize = 30.sp, fontWeight = FontWeight.ExtraBold)
            Text("Arena", fontSize = 30.sp, fontWeight = FontWeight.ExtraBold, color = NeonCyan)
        }
        Row(Modifier.fillMaxWidth().border(1.dp, Outline, RoundedCornerShape(14.dp)).padding(4.dp)) {
            listOf("python" to "Python", "cpp" to "C++").forEach { (id, label) ->
                val active = user.preferredLanguage == id
                Text(label, Modifier.weight(1f).clip(RoundedCornerShape(10.dp))
                    .background(if (active) NeonCyan else Color.Transparent)
                    .clickable { onLanguageSelected(id) }.padding(vertical = 12.dp),
                    color = if (active) BgDarker else TextSecondary,
                    textAlign = TextAlign.Center, fontWeight = FontWeight.Bold)
            }
        }
        Column(Modifier.fillMaxWidth().clip(frame).background(BgCard).border(1.dp, Outline, frame)) {
            Image(painterResource(R.drawable.expedition), null,
                Modifier.fillMaxWidth().aspectRatio(2.2f), alignment = Alignment.CenterEnd,
                contentScale = ContentScale.Crop)
            Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Level " + level.toString().padStart(2, '0'),
                    Modifier.border(1.dp, NeonCyan, RoundedCornerShape(8.dp)).padding(horizontal = 10.dp, vertical = 4.dp),
                    color = NeonCyan, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Text(challenge.title.substringBefore(" (Level "), fontWeight = FontWeight.ExtraBold, fontSize = 27.sp, lineHeight = 32.sp)
                Text(challenge.description.substringBefore("\n\n"), color = TextSecondary, lineHeight = 22.sp, fontSize = 15.sp)
                Button(onClick = onStartChallenge, enabled = !isCompletedToday,
                    modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp), shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = BgDarker)) {
                    Text(if (isCompletedToday) "✓ Level complete" else "▶   Start challenge", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
        Column(Modifier.fillMaxWidth().background(BgCard, frame).border(1.dp, Outline, frame).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Progress", fontSize = 21.sp, fontWeight = FontWeight.Bold)
            Text("${languageProgress.size} of 200 levels complete", fontSize = 13.sp, color = TextSecondary)
            Box(Modifier.fillMaxWidth()) {
                Box(Modifier.fillMaxWidth(.8f).align(Alignment.TopCenter).padding(top = 15.dp).height(3.dp).background(Outline))
                Row {
                    for (step in start until start + 5) {
                        val reached = step <= level
                        Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(Modifier.size(33.dp).background(if (reached) NeonCyan else BgDarker, frame)
                                .border(1.dp, if (reached) NeonCyan else Outline, frame), contentAlignment = Alignment.Center) {
                                Text(if (step <= languageProgress.size) "✓" else step.toString(),
                                    color = if (reached) BgDarker else TextPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            }
                            Text(topics[(step - 1) % 10], Modifier.padding(top = 6.dp), fontSize = 10.sp,
                                lineHeight = 13.sp, textAlign = TextAlign.Center, color = TextSecondary)
                        }
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Stat("★  Score", user.score, NeonCyan)
                Stat("♨  Streak", streak, if (recovering || days >= 3) TextMuted else NeonCyan)
            }
            if (recovering) Text("Complete two levels today to save your streak.", color = TextSecondary)
        }
        Column(Modifier.fillMaxWidth().background(BgCard, frame).border(1.dp, Outline, frame).padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Concept Guide", fontWeight = FontWeight.Bold, fontSize = 21.sp, color = NeonCyan)
            challenge.tutorial.orEmpty().split("\n\n").forEach {
                Text(it.replace("**", "").replace("`", ""), fontSize = 15.sp, color = TextSecondary, lineHeight = 23.sp)
            }
        }
    }
}

private val Outline = Color(0xFF304964)

@Composable
private fun RowScope.Stat(label: String, value: Int, accent: Color) {
    Column(Modifier.weight(1f).background(Color(0xFF0E282F), RoundedCornerShape(12.dp)).padding(12.dp)) {
        Text(label, color = accent, fontSize = 14.sp)
        Text(value.toString(), fontWeight = FontWeight.Bold, fontSize = 22.sp)
    }
}
