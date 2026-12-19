import {useTodoLists} from "../lib/todo";
import {TodoListView} from "./todoListView";
import {AddTodoList} from "./addTodoList";

export function TodoLists() {
    const lists = useTodoLists();

    if (!lists) {
        return null;
    }

    return (
        <div>
            <div className="flex flex-wrap justify-center">
                {lists.map(list => (
                    <TodoListView key={list.id} todoList={list} />
                ))}
            </div>
            <AddTodoList hasAnyList={lists.length > 0}/>
        </div>
    );
}
