import { combineRgb } from '@companion-module/base'
import type { ModuleInstance } from './main.js'

export function UpdateFeedbacks(self: ModuleInstance): void {
	self.setFeedbackDefinitions({
		componentState: {
			name: 'Component State',
			type: 'boolean',
			description: 'Indicates if the component is currently playing (state "In")',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [
				{
					id: 'componentState',
					type: 'dropdown',
					default: '1',
					label: 'Component',
					choices: self.componentChoices,
				},
			],
			callback: (feedback) => {
				self.log('debug', `Checking feedback for component state: ${feedback.options.componentState}`)
				const rowId = String(feedback.options.componentState)
				const state = self.store.getCell('rundown-1', rowId, 'state')
				self.log('debug', `State for row ${rowId}: ${state}`)
				if (state === 'In') {
					return true // Feedback is active
				} else {
					return false // Feedback is inactive
				}
			},
		},
	})
}
