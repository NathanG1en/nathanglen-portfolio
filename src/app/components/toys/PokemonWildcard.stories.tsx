import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import PokemonWildcard from "./PokemonWildcard";

const meta = {
  component: PokemonWildcard,
  tags: ["ai-generated"],
} satisfies Meta<typeof PokemonWildcard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText("#197")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: /next companion/i })
    );
    await expect(await canvas.findByText("#448")).toBeVisible();
  },
};
