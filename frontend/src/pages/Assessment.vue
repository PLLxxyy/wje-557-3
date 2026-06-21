<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import EChartPanel from '../components/common/EChartPanel.vue'
import EmptyState from '../components/common/EmptyState.vue'
import { assessmentRadarOption } from '../charts/assessmentRadar'
import { answerOptions, assessmentQuestions } from '../constants/assessment-questions'
import { AssessmentType } from '../constants/enums'
import { useAssessment } from '../hooks/useAssessment'
import type { Assessment } from '../types/assessment'

const { assessments, latest, loadAssessments, submitAssessment } = useAssessment()
const selectedType = ref<AssessmentType.PHQ9 | AssessmentType.GAD7>(AssessmentType.PHQ9)
const step = ref(0)
const answers = ref<number[]>([])
const expandedIds = ref<Set<string>>(new Set())

const questions = computed(() => assessmentQuestions[selectedType.value])
const currentQuestion = computed(() => questions.value[step.value])

onMounted(loadAssessments)

function answer(score: number) {
  answers.value[step.value] = score
  if (step.value < questions.value.length - 1) {
    step.value += 1
  }
}

async function submit() {
  const completedAnswers = questions.value.map((_, index) => answers.value[index] ?? 0)
  await submitAssessment(selectedType.value, completedAnswers)
  answers.value = []
  step.value = 0
  window.dispatchEvent(new CustomEvent('mindwell:toast', { detail: '测评报告已生成。' }))
}

function toggleExpand(id: string) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id)
  } else {
    expandedIds.value.add(id)
  }
  expandedIds.value = new Set(expandedIds.value)
}

function isExpanded(id: string) {
  return expandedIds.value.has(id)
}

function dimensionScore(assessment: Assessment) {
  return assessment.questions.map((q, i) => ({
    dimension: q.dimension,
    score: assessment.answers[i] ?? 0,
  }))
}

const scoreLabels = ['完全没有', '几天', '一半以上天数', '几乎每天']
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">Assessment</p>
    <h1>心理测评</h1>
    <p>PHQ-9 与 GAD-7 本地测评，结果只保存在当前浏览器。</p>
  </section>

  <section class="workspace-grid">
    <div class="surface assessment-card">
      <div class="filter-row">
        <button type="button" :class="{ active: selectedType === AssessmentType.PHQ9 }" @click="selectedType = AssessmentType.PHQ9; step = 0; answers = []">PHQ-9</button>
        <button type="button" :class="{ active: selectedType === AssessmentType.GAD7 }" @click="selectedType = AssessmentType.GAD7; step = 0; answers = []">GAD-7</button>
      </div>
      <p class="eyebrow">{{ step + 1 }} / {{ questions.length }}</p>
      <h2>{{ currentQuestion.text }}</h2>
      <div class="answer-list">
        <button v-for="option in answerOptions" :key="option.score" type="button" :class="{ active: answers[step] === option.score }" @click="answer(option.score)">
          {{ option.label }}
        </button>
      </div>
      <div class="action-row">
        <button type="button" :disabled="step === 0" @click="step -= 1">上一题</button>
        <button class="primary-action" type="button" @click="submit">生成报告</button>
      </div>
    </div>

    <aside class="surface">
      <EChartPanel title="最近一次维度雷达" :option="assessmentRadarOption(latest)" />
      <div v-if="latest" class="report-box">
        <strong>{{ latest.type }} · {{ latest.totalScore }} 分 · {{ latest.severity }}</strong>
        <ul>
          <li v-for="item in latest.recommendations" :key="item">{{ item }}</li>
        </ul>
      </div>
      <EmptyState v-else title="暂无测评报告" description="完成一次答题后，这里会显示图表和建议。" />
    </aside>
  </section>

  <section class="surface">
    <div class="section-title">
      <h2>历史报告</h2>
      <span>{{ assessments.length }} 次</span>
    </div>
    <article v-for="item in assessments" :key="item.id" class="history-row-item">
      <div class="history-row" @click="toggleExpand(item.id)">
        <strong>{{ item.type }} · {{ item.severity }}</strong>
        <span>{{ item.totalScore }} 分</span>
        <div class="history-meta">
          <time>{{ item.completedAt.slice(0, 10) }}</time>
          <span class="expand-icon">{{ isExpanded(item.id) ? '−' : '+' }}</span>
        </div>
      </div>
      <div v-if="isExpanded(item.id)" class="dimension-detail">
        <div v-for="dim in dimensionScore(item)" :key="dim.dimension" class="dim-row">
          <span class="dim-name">{{ dim.dimension }}</span>
          <div class="dim-bar-wrap">
            <div class="dim-bar" :style="{ width: (dim.score / 3) * 100 + '%' }" />
          </div>
          <span class="dim-score">{{ dim.score }} · {{ scoreLabels[dim.score] }}</span>
        </div>
      </div>
    </article>
  </section>
</template>

