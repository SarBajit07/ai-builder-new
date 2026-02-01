import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    JoinColumn,
} from "typeorm";
import { Project } from "./Project";

@Entity()
export class ChatHistory {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    projectId!: string;

    @ManyToOne(() => Project, {
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "projectId" })
    project!: Project;

    @Column()
    role!: "user" | "assistant";

    @Column("text")
    message!: string;

    @CreateDateColumn()
    createdAt!: Date;
}
