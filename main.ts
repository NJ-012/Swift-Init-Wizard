// 1. Interfaces for Type Safety
interface TemplateArg {
    key: string;
    kind: 'string' | 'boolean' | 'enum';
    label: string;
    choices?: string[];
}

// 2. Element Selectors
const jsonArea = document.getElementById('json-input') as HTMLTextAreaElement;
const form = document.getElementById('dynamic-form') as HTMLFormElement;
const buildBtn = document.getElementById('build-btn') as HTMLButtonElement;
const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;

// Default Placeholder JSON
const defaultSchema: TemplateArg[] = [
    { key: "name", kind: "string", label: "Project Name" },
    { key: "database", kind: "enum", label: "Database Driver", choices: ["Postgres", "MySQL", "SQLite"] },
    { key: "leaf", kind: "boolean", label: "Enable Leaf Templates" }
];
jsonArea.value = JSON.stringify(defaultSchema, null, 2);

// 3. The Core Rendering Engine
function renderWizard(schema: TemplateArg[]) {
    form.innerHTML = ''; // Clear old fields
    
    schema.forEach(arg => {
        const group = document.createElement('div');
        group.className = 'field-group';

        const label = document.createElement('label');
        label.innerText = arg.label;
        group.appendChild(label);

        // Logic based on kind
        switch (arg.kind) {
            case 'string':
                const txt = document.createElement('input');
                txt.type = 'text';
                txt.name = arg.key;
                group.appendChild(txt);
                break;

            case 'boolean':
                const chk = document.createElement('input');
                chk.type = 'checkbox';
                chk.name = arg.key;
                group.appendChild(chk);
                break;

            case 'enum':
                const sel = document.createElement('select');
                sel.name = arg.key;
                arg.choices?.forEach(c => {
                    const opt = document.createElement('option');
                    opt.value = c.toLowerCase();
                    opt.innerText = c;
                    sel.appendChild(opt);
                });
                group.appendChild(sel);
                break;
        }
        form.appendChild(group);
    });
    submitBtn.classList.remove('hidden');
}

// 4. Event Listeners
buildBtn.addEventListener('click', () => {
    try {
        const schema = JSON.parse(jsonArea.value);
        renderWizard(schema);
    } catch (e) {
        alert("Invalid JSON format!");
    }
});

submitBtn.addEventListener('click', () => {
    const data = new FormData(form);
    const output = Object.fromEntries(data.entries());
    console.log("Submitting to Swift CLI:", output);
    alert(`CLI Execution: swift package init --template [name] ${JSON.stringify(output)}`);
});