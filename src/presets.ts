import { combineRgb, type CompanionButtonPresetDefinition } from '@companion-module/base'
import { ModuleInstance } from './main.js'

export function GetPresets(self: ModuleInstance): void {
	const presets: {
		[id: string]: CompanionButtonPresetDefinition | undefined
	} = {}

	const componentChoices = self.componentChoices
	componentChoices.forEach((componentChoice) => {
		const toggleComponent = getToggleComponent(componentChoice)
		presets[`toggleComponent-${componentChoice.id}`] = toggleComponent
	})

	self.setPresetDefinitions(presets)
}

function getToggleComponent(componentChoice: { id: string; label: string }): CompanionButtonPresetDefinition {
	return {
		type: 'button',
		name: `${componentChoice.label}-${componentChoice.id}`,
		category: 'Toggle Components',
		style: {
			text: componentChoice.label,
			size: 'auto',
			color: combineRgb(255, 255, 255),
			bgcolor: combineRgb(0, 0, 0),
		},
		steps: [
			{
				down: [
					{
						actionId: 'playComponent',
						options: {
							select: componentChoice.id,
						},
					},
				],
				up: [],
			},
			{
				down: [
					{
						actionId: 'stopComponent',
						options: {
							select: componentChoice.id,
						},
					},
				],
				up: [],
			},
		],
		feedbacks: [
			{
				feedbackId: 'componentState',
				options: {
					componentState: componentChoice.id,
				},
				style: {
					bgcolor: combineRgb(255, 0, 0),
					color: combineRgb(0, 0, 0),
				},
			},
		],
	}
}
