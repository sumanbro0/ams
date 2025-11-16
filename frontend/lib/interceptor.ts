import { client } from "@/client/client.gen";
import { refreshToken as RefreshToken } from "@/client";
import { useAuthStore } from "@/features/auth/use-auth-store";
import type { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from "axios";

let isRefreshing = false;
let failedQueue: any[] = [];


const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((p) => {
        if (error) {
            p.reject(error);
        } else {
            p.resolve(token);
        }
    });

    failedQueue = [];
};
client.instance.interceptors.request.use(
    (config) => {
        const { accessToken } = useAuthStore.getState();
        if (accessToken && config.headers) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);
client.instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
            const { refreshToken } = useAuthStore.getState();

            if (!refreshToken) {
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return client.instance(originalRequest);
                    })
                    .catch(Promise.reject);
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const res = await RefreshToken({
                    body: {
                        refresh: refreshToken,
                    },
                });

                const newAccessToken = res.data?.access;
                const newRefreshToken = res.data?.refresh;

                useAuthStore.setState({
                    accessToken: newAccessToken,
                    refreshToken: newRefreshToken,
                });

                processQueue(null, newAccessToken);

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return client.instance(originalRequest);
            } catch (err) {
                processQueue(err, null);
                useAuthStore.setState({ accessToken: null, refreshToken: null });
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);