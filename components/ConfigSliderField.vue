<script setup lang="ts">
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Slider } from '~/components/ui/slider'

const props = defineProps<{
  name: string
  label: string
  description: string
  min: number
  max: number
  step: number
  defaultValue: number[]
  formatValue?: (value: number) => string
}>()

function displayValue(value: number[] | undefined): string {
  const v = value?.[0] ?? props.defaultValue[0]
  return props.formatValue ? props.formatValue(v) : String(v)
}
</script>

<template>
  <FormField v-slot="{ componentField, value }" :name="name">
    <FormItem>
      <FormLabel>{{ label }}</FormLabel>
      <FormControl>
        <Slider
          v-bind="componentField"
          :default-value="defaultValue"
          :max="max"
          :min="min"
          :step="step"
        />
      </FormControl>
      <FormDescription class="flex justify-between">
        <span>{{ description }}</span>
        <span>{{ displayValue(value) }}</span>
      </FormDescription>
      <FormMessage />
    </FormItem>
  </FormField>
</template>
