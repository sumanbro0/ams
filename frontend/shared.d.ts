declare module '*.css';
declare module '*.scss';
declare module '*.sass';


interface JwtPayload {
    exp: number;
    iat: number;
    jti: string;
    username: string;
    role: string;
}
interface ServerError extends AxiosError {
    detail: string
}