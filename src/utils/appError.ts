class AppError extends Error {
    constructor(public statuscode: number, message: string) {
        super(message);
        this.statuscode = statuscode;
        this.name = "AppError"
    }
}

export default AppError;