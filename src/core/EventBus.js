export const bus=new EventTarget()
export function emit(name){bus.dispatchEvent(new Event(name))}
