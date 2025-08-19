import type { ModuleInstance } from './main.js'

export function UpdateActions(self: ModuleInstance): void {
	const minChoicesForSearch = 5
	self.setActionDefinitions({
		playComponent: {
			name: 'Play Component',
			options: [
				{
					id: 'select',
					type: 'dropdown',
					label: 'Select Component',
					default: '1',
					choices: self.componentChoices,
					minChoicesForSearch,
				},
			],
			callback: async (event) => {
				const rowId = String(event.options.select)
				self.store.setCell('rundown-1', rowId, 'state', 'In')
			},
		},
		stopComponent: {
			name: 'Stop Component',
			options: [
				{
					id: 'select',
					type: 'dropdown',
					label: 'Select Component',
					default: '1',
					choices: self.componentChoices,
					minChoicesForSearch,
				},
			],
			callback: async (event) => {
				const rowId = String(event.options.select)
				self.store.setCell('rundown-1', rowId, 'state', 'Out1')
			},
		},
		updateComponent: {
			name: 'Update Component',
			description:
				'Update the selected component with the fields as they are last entered into the singularity frontend',
			options: [
				{
					id: 'select',
					type: 'dropdown',
					label: 'Select Component',
					default: '1',
					choices: self.componentChoices,
					minChoicesForSearch,
				},
			],
			callback: async (event) => {
				const rowId = String(event.options.select)
				self.store.setCell('rundown-1', rowId, 'update', Date.now())
			},
		},
		// setComponentText:{
		// 	name: 'Set Component Textfield',
		// 	options: [
		// 		{
		// 			id: 'select',
		// 			type: 'dropdown',
		// 			label: 'Select Component',
		// 			default: '1',
		// 			choices: self.componentChoices,
		// 			minChoicesForSearch
		// 		},
		// 		{
		// 			id: 'text',
		// 			type: 'textinput',
		// 			label: 'Text',
		// 			default: '',
		// 		}
		// 	],
		// 	callback: async (event) => {
		// 		const rowId = String(event.options.select);
		// 		const text = String(event.options.text);
		// 		self.store.setCell('rundown-1', rowId, 'text', text)
		// 	}
		// }
	})
}
