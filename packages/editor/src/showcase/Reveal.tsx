import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode, type RefObject } from "react";
import type { Group } from "three";
import { easeInOut, easeOutBack, progressOf } from "./timeline";

export type RevealKind = "rise" | "drop" | "grow" | "unroll";

type Triple = readonly [number, number, number];

type RevealProps = {
  clockRef: RefObject<number>;
  start: number;
  duration: number;
  kind: RevealKind;
  pivot?: Triple;
  children: ReactNode;
};

const FLAT = 0.03;
const DROP_HEIGHT = 1.6;
const HIDDEN = 0.0001;

const shape = (
  group: Group,
  kind: RevealKind,
  share: number,
  pivot: Triple,
) => {
  const eased = easeInOut(share);
  group.position.set(...pivot);
  group.scale.set(1, 1, 1);
  if (kind === "rise") group.scale.y = FLAT + (1 - FLAT) * eased;
  if (kind === "unroll") group.scale.x = Math.max(HIDDEN, eased);
  if (kind === "grow")
    group.scale.setScalar(Math.max(HIDDEN, easeOutBack(share)));
  if (kind === "drop") {
    group.position.y = pivot[1] + (1 - eased) * DROP_HEIGHT;
    group.scale.setScalar(0.85 + 0.15 * eased);
  }
  group.visible = kind === "rise" || share > 0;
};

export function Reveal({
  clockRef,
  start,
  duration,
  kind,
  pivot = [0, 0, 0],
  children,
}: RevealProps) {
  const outer = useRef<Group>(null);

  useFrame(() => {
    if (outer.current)
      shape(
        outer.current,
        kind,
        progressOf(clockRef.current, start, duration),
        pivot,
      );
  });

  return (
    <group ref={outer} position={[...pivot]}>
      <group position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
    </group>
  );
}
