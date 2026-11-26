import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import ProjectCard from "./ProjectCard";
import { PROJECTS } from "@/data/projects";

const meta = {
  component: ProjectCard,
  tags: ["ai-generated"],
} satisfies Meta<typeof ProjectCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Featured: Story = {
  args: {
    project: PROJECTS[0],
    onSelect: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole("button", {
      name: /open details for tampa bay rays capstone/i,
    });
    await userEvent.click(card);
    await expect(args.onSelect).toHaveBeenCalledWith(PROJECTS[0]);
  },
};

export const WithoutImage: Story = {
  args: {
    project: {
      ...PROJECTS[1],
      image: undefined,
    },
    onSelect: fn(),
  },
};
