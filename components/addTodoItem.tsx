import {useState} from "react";
import {TextInput} from "flowbite-react";
import {addItem} from "../lib/todo";

interface Props {
    listId: number;
}

export function AddTodoItem({ listId }: Props) {
    const [title, setTitle] = useState('');

    return (
        <div>
            <div>
                <TextInput
                    type="text"
                    placeholder="Add todo item..."
                    value={title}
                    onChange={ev => setTitle(ev.target.value)}
                    onKeyUp={async ev => {
                        if (ev.key === 'Enter' && await addItem(listId, title) != null) {
                            setTitle('');
                        }
                    }}
                />
            </div>
        </div>
    );
}
