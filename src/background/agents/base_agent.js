export class BaseAgent {
    constructor(name) {
        this.name = name;
    }

    async execute(payload, context) {
        throw new Error('execute() must be implemented by subclass');
    }

    createResult(data, newTasks = []) {
        return {
            success: true,
            data: data,
            newTasks: newTasks
        };
    }

    createError(message) {
        return {
            success: false,
            error: message
        };
    }
}
