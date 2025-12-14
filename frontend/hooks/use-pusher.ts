// hooks/use-pusher.ts
import { useEffect, useState } from "react";
import { pusherClient } from "@/lib/pusher";
import { Channel } from "pusher-js";
import { playNotification } from "@/lib/utils";
import { useUserSession } from "./use-user-session";

export function usePusherChannel(channelName: string) {
  const [channel, setChannel] = useState<Channel | null>(null);

  useEffect(() => {
    const channel = pusherClient.subscribe(channelName);
    setChannel(channel);
    return () => {
      pusherClient.unsubscribe(channelName);
    };
  }, [channelName]);

  return channel;
}

export function usePusherEvent<T>(
  channel: Channel | null,
  eventName: string,
  callback: (data: T) => void
) {
  useEffect(() => {
    if (!channel) return;

    const handleEvent = (data: T) => {
      console.log("event name", eventName);
      console.log("data", data);

      setTimeout(() => {
        document.title = `(${eventName.replace(".", " ")})`;
      }, 1000);
      callback(data);
    };

    channel.bind(eventName, handleEvent);
    return () => {
      channel.unbind(eventName, handleEvent);
    };
  }, [channel, eventName, callback]);
}
