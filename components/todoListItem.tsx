import {deleteItem, TodoItem, toggleItem} from "../lib/todo";
import {Checkbox} from "flowbite-react";
import { FaTrash } from "react-icons/fa";

interface Props {
    item: TodoItem;
}
export function TodoListItem({ item }: Props) {
    return (
        <div className={'row ' + (item.done ? 'done' : '') + " flex items-start py-2"}>
            <div className="pr-3">
                <Checkbox
                    checked={item.done}
                    onChange={ev => toggleItem(item.id, ev.target.checked)}
                />
            </div>
            <div className="todo-item-text">{item.title}</div>
            <div className="pl-3 p-1">
                <a onClick={() => deleteItem(item.id)} title="Delete item">
                    <FaTrash />
                </a>
            </div>
        </div>
    );
}
