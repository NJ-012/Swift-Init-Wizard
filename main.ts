// 1. Interfaces for Type Safety
interface TemplateArg {
    key: string;
    kind: 'string' | 'boolean' | 'enum' | 'path' | 'repeating';
    label: string;
    required?: boolean;
    choices?: string[];
}

// 2. Element Selectors (Updated for your Industrial UI)
const jsonArea = document.getElementById('json-input') as HTMLTextAreaElement;
const form = document.getElementById('dynamic-form') as HTMLFormElement;
const buildBtn = document.getElementById('build-btn') as HTMLButtonElement;
const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;
const resultContainer = document.getElementById('result-container') as HTMLDivElement;
const commandText = document.getElementById('command-text') as HTMLParagraphElement;

// 3. The Core Rendering Engine
function renderWizard(schema: TemplateArg[]) {
    form.innerHTML = ''; 
    
    schema.forEach(arg => {
        const group = document.createElement('div');
        group.className = 'input-card';
        if (arg.required) group.setAttribute('data-required', 'true');

        const label = document.createElement('label');
        label.innerText = arg.label;
        group.appendChild(label);

        switch (arg.kind) {
            case 'string':
                const txt = document.createElement('input');
                txt.type = 'text';
                txt.name = arg.key;
                txt.oninput = validate;
                group.appendChild(txt);
                break;

            case 'path':
                const pRow = document.createElement('div');
                pRow.className = 'path-row';
                const pInp = document.createElement('input');
                pInp.type = 'text'; pInp.name = arg.key;
                const pBtn = document.createElement('button');
                pBtn.type = 'button'; pBtn.innerText = 'BROWSE';
                pBtn.onclick = () => {
                    pInp.value = '~/Documents/Swift/' + ((form.elements.namedItem('name') as HTMLInputElement)?.value || 'NewProject');
                    validate();
                };
                pRow.append(pInp, pBtn);
                group.appendChild(pRow);
                break;

            case 'repeating':
                const rCont = document.createElement('div');
                const addBtn = document.createElement('button');
                addBtn.type = 'button'; addBtn.className = 'add-btn'; addBtn.innerText = '+ ITEM';
                addBtn.onclick = () => {
                    const row = document.createElement('div');
                    row.className = 'repeat-row';
                    row.innerHTML = `<input type="text" name="${arg.key}" style="flex:1">`;
                    const rem = document.createElement('button');
                    rem.type = 'button'; rem.innerText = '×';
                    rem.onclick = () => { row.remove(); validate(); };
                    row.appendChild(rem);
                    rCont.appendChild(row);
                    validate();
                };
                group.append(rCont, addBtn);
                break;

            case 'boolean':
                const chkRow = document.createElement('div');
                chkRow.className = 'toggle-row';
                const chk = document.createElement('input');
                chk.type = 'checkbox'; chk.name = arg.key;
                const chkLabel = document.createElement('span');
                chkLabel.innerText = "Enabled";
                chkRow.append(chk, chkLabel);
                group.appendChild(chkRow);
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
    validate();
}

// 4. Validation Logic
function validate() {
    let valid = true;
    const requiredFields = form.querySelectorAll('.input-card[data-required="true"]');
    requiredFields.forEach(card => {
        const input = card.querySelector('input') as HTMLInputElement;
        if (!input.value.trim()) {
            card.classList.add('invalid');
            valid = false;
        } else card.classList.remove('invalid');
    });
    submitBtn.disabled = !valid;
}

// 5. Event Listeners
buildBtn.addEventListener('click', () => {
    try {
        renderWizard(JSON.parse(jsonArea.value));
    } catch (e) {
        alert("Invalid JSON format!");
    }
});

submitBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data: any = {};
    
    formData.forEach((val, key) => {
        if (data[key]) {
            if (!Array.isArray(data[key])) data[key] = [data[key]];
            data[key].push(val);
        } else data[key] = val;
    });

    // Assemble CLI Command
    let cmd = "swift package init";
    for (const [k, v] of Object.entries(data)) {
        if (v === 'on') cmd += ` --${k}`;
        else if (Array.isArray(v)) v.filter((i:any) => i.trim()).forEach(i => cmd += ` --${k} "${i}"`);
        else if (v) cmd += ` --${k} "${v}"`;
    }

    commandText.innerText = cmd;
    if (resultContainer) resultContainer.style.display = 'block';
});