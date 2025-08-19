import { InstanceBase, runEntrypoint, InstanceStatus, SomeCompanionConfigField } from '@companion-module/base'
import { GetConfigFields, type ModuleConfig } from './config.js'
import { UpdateVariableDefinitions } from './variables.js'
import { UpgradeScripts } from './upgrades.js'
import { UpdateActions } from './actions.js'
import { UpdateFeedbacks } from './feedbacks.js'
import { createMergeableStore, MergeableStore } from 'tinybase'
import { createWsSynchronizer, WsSynchronizer } from 'tinybase/synchronizers/synchronizer-ws-client'
import { GetPresets } from './presets.js'

export class ModuleInstance extends InstanceBase<ModuleConfig> {
	config!: ModuleConfig // Setup in init()
	store!: MergeableStore
	componentChoices: { id: string; label: string }[] = []
	clientSynchronizer!: WsSynchronizer<WebSocket>

	constructor(internal: unknown) {
		super(internal)
	}

	async init(config: ModuleConfig): Promise<void> {
		this.config = config
		this.store = createMergeableStore()

		this.log('debug', `Connecting to Singularity at ws://${config.host}:${config.port}`)
		this.updateStatus(InstanceStatus.Connecting, 'Connecting to Singularity')
		this.clientSynchronizer = await createWsSynchronizer(
			this.store,
			new WebSocket(`ws://${config.host}:${config.port}`),
		)

		await this.clientSynchronizer.startSync()

		// Check if websocket is properly connected
		const webSocket = this.clientSynchronizer.getWebSocket()
		if (!webSocket || webSocket.readyState !== WebSocket.OPEN) {
			this.log('error', 'Failed to establish WebSocket connection to Singularity')
			this.updateStatus(InstanceStatus.ConnectionFailure, 'WebSocket connection failed')
			return
		}

		//Initialize componentchoices on first load
		const rundown = this.store.getTable('rundown-1')
		Object.entries(rundown).forEach(([rowId, row]) => {
			this.log('debug', `Adding choice for row ${rowId}: ${JSON.stringify(row.name)}`)
			this.componentChoices.push({
				id: String(rowId),
				label: String(row.name),
			})
		})

		//Update component choices if a name change is done (also triggers on new or removed components)
		this.store.addCellListener('rundown-1', null, 'name', (_, __, rowId, ___, newValue) => {
			const choice = this.componentChoices.find((c) => c.id === String(rowId))
			if (choice) {
				choice.label = String(newValue)
			} else {
				this.componentChoices.push({
					id: String(rowId),
					label: String(newValue),
				})
			}

			// Update action and feedback definitions with new choices
			this.updateActions()
			this.updateFeedbacks()
			this.updatePresets()
		})

		//Check feedbacks for state changes
		this.store.addCellListener('rundown-1', null, 'state', (_, __, ___, ____, ______) => {
			this.checkFeedbacks('componentState')
		})

		this.updateActions() // export actions
		this.updateFeedbacks() // export feedbacks
		this.updateVariableDefinitions() // export variable definitions
		this.updatePresets()
		this.updateStatus(InstanceStatus.Ok)
	}

	// When module gets deleted
	async destroy(): Promise<void> {
		await this.clientSynchronizer.destroy()
		this.log('debug', 'destroy')
	}

	async configUpdated(config: ModuleConfig): Promise<void> {
		this.config = config
	}

	// Return config fields for web config
	getConfigFields(): SomeCompanionConfigField[] {
		return GetConfigFields()
	}

	updateActions(): void {
		UpdateActions(this)
	}

	updateFeedbacks(): void {
		UpdateFeedbacks(this)
	}

	updatePresets(): void {
		GetPresets(this)
	}

	updateVariableDefinitions(): void {
		UpdateVariableDefinitions(this)
	}
}

runEntrypoint(ModuleInstance, UpgradeScripts)
