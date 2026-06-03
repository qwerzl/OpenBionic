<script setup lang="ts">
import { useForm } from 'vee-validate'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast/use-toast'
import { DEFAULT_CONFIG, configSchema } from '~/lib/config'

useHead({
  title: 'OpenBionic',
})

const { toast } = useToast()

const config = ref<Config>({ ...DEFAULT_CONFIG })

const { handleSubmit } = useForm({
  validationSchema: configSchema,
})

const onSubmit = handleSubmit((values) => {
  config.value = values
  toast({
    description: 'Configuration saved!',
  })
})
</script>

<template>
  <Nav />
  <Dialog>
    <div class="w-screen flex justify-center mt-2">
      <Tabs default-value="text" class="w-screen p-4">
        <div class="flex space-x-2">
          <TabsList class="grid w-full grid-cols-2">
            <TabsTrigger value="text">
              Text
            </TabsTrigger>
            <TabsTrigger value="file">
              File
            </TabsTrigger>
          </TabsList>
          <DialogTrigger as-child>
            <Button variant="outline">
              <Icon name="lucide:settings" />
            </Button>
          </DialogTrigger>
        </div>
        <TabsContent value="text">
          <TransformersText :config="config" />
        </TabsContent>
        <TabsContent value="file">
          <TransformersFile :config="config" />
        </TabsContent>
      </Tabs>
    </div>
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Edit configuration</DialogTitle>
        <DialogDescription>
          Make changes to your configurations here.
        </DialogDescription>
      </DialogHeader>
      <form class="space-y-6" @submit="onSubmit">
        <ConfigSliderField
          name="fixation"
          label="Fixation Level"
          description="How much boldness would you like?"
          :min="1"
          :max="5"
          :step="1"
          :default-value="config.fixation"
          :format-value="(v: number) => `Level ${v}`"
        />

        <hr>
        <div class="font-bold mb-4">
          Opacity
        </div>
        <ConfigSliderField
          name="opacityHighlighted"
          label="Highlighted"
          description="Choose an opacity."
          :min="1"
          :max="100"
          :step="1"
          :default-value="config.opacityHighlighted"
          :format-value="(v: number) => `${v}%`"
        />
        <ConfigSliderField
          name="opacityDefault"
          label="Default"
          description="Choose an opacity."
          :min="1"
          :max="100"
          :step="1"
          :default-value="config.opacityDefault"
          :format-value="(v: number) => `${v}%`"
        />
        <DialogFooter>
          <Button type="submit">
            Save changes
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
