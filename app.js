document.addEventListener('DOMContentLoaded', () => {

    // --- STATE MANAGEMENT ---
    let currentStep = 1;
    const totalSteps = 10;
    
    // Default dynamic lists
    let collectionItems = [
        { purpose: '회원 가입 및 관리', customPurpose: '', items: '성명, 이메일 주소, 비밀번호, 휴대전화번호', period: '회원 탈퇴 시 즉시 파기' },
        { purpose: '재화 또는 서비스 제공', customPurpose: '', items: '서비스 이용기록, 기기 정보, 결제수단 정보', period: '서비스 제공 완료 및 요금 결제 정산 완료 시까지' }
    ];

    let thirdPartyItems = [];
    let consignmentItems = [];
    let overseasItems = [];

    // Predefined purposes based on South Korea 2026 Privacy Guidelines
    const presetPurposes = [
        '회원 가입 및 관리',
        '재화 또는 서비스 제공',
        '서비스 개선 및 분석',
        '서비스 개발',
        '마케팅 및 광고에의 활용',
        '고충 처리',
        '기타 직접 입력'
    ];

    // --- DOM ELEMENTS ---
    const welcomeOverlay = document.getElementById('welcomeOverlay');
    const btnStart = document.getElementById('btnStart');
    const themeToggle = document.getElementById('themeToggle');
    const stepper = document.getElementById('stepper');
    
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    
    // Toggle displays
    const collectsChildInfo = document.getElementById('collectsChildInfo');
    const childInfoBlock = document.getElementById('childInfoBlock');
    
    const hasThirdParty = document.getElementById('hasThirdParty');
    const thirdPartyBlock = document.getElementById('thirdPartyBlock');
    
    const hasConsignment = document.getElementById('hasConsignment');
    const consignmentBlock = document.getElementById('consignmentBlock');
    
    const hasOverseasTransfer = document.getElementById('hasOverseasTransfer');
    const overseasBlock = document.getElementById('overseasBlock');
    
    const usesCookies = document.getElementById('usesCookies');
    const cookiesBlock = document.getElementById('cookiesBlock');
    
    const allowsBehavioralAd = document.getElementById('allowsBehavioralAd');
    const behavioralAdBlock = document.getElementById('behavioralAdBlock');
    
    const usesGenerativeAI = document.getElementById('usesGenerativeAI');
    const generativeAiBlock = document.getElementById('generativeAiBlock');

    // Repeater Containers
    const collectionRepeater = document.getElementById('collectionRepeater');
    const thirdPartyRepeater = document.getElementById('thirdPartyRepeater');
    const consignmentRepeater = document.getElementById('consignmentRepeater');
    const overseasRepeater = document.getElementById('overseasRepeater');
    
    // Repeater Buttons
    const btnAddCollection = document.getElementById('btnAddCollection');
    const btnAddThirdParty = document.getElementById('btnAddThirdParty');
    const btnAddConsignment = document.getElementById('btnAddConsignment');
    const btnAddOverseas = document.getElementById('btnAddOverseas');
    
    // Preview Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    const previewBody = document.getElementById('previewBody');
    const previewFilename = document.getElementById('previewFilename');
    const btnCopy = document.getElementById('btnCopy');
    const btnDownload = document.getElementById('btnDownload');
    const toast = document.getElementById('toast');
    let activeTab = 'html'; 

    // --- WELCOME & INITIALIZATION ---
    btnStart.addEventListener('click', () => {
        welcomeOverlay.style.opacity = '0';
        setTimeout(() => {
            welcomeOverlay.style.display = 'none';
        }, 400);
    });

    // --- THEME SWITCHING ---
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        
        if (newTheme === 'light') {
            themeToggle.innerHTML = `
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>`;
        } else {
            themeToggle.innerHTML = `
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.364l-.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>`;
        }
    });

    // --- BUSINESS TYPE LABEL TOGGLE ---
    const businessType = document.getElementById('businessType');
    const lblCompanyName = document.getElementById('lblCompanyName');
    const companyNameInput = document.getElementById('companyName');

    businessType.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'individual') {
            lblCompanyName.innerText = '개인정보처리자명 (이름 또는 상호)';
            companyNameInput.placeholder = '예: 홍길동 또는 시큐어코더';
        } else if (val === 'corporation') {
            lblCompanyName.innerText = '개인정보처리자 상호 (법인명)';
            companyNameInput.placeholder = '예: (주)안티그래비티';
        } else {
            lblCompanyName.innerText = '단체 및 기관명';
            companyNameInput.placeholder = '예: 한국오픈소스학회';
        }
        updatePreview();
    });

    // --- TOGGLE CONTROLLERS ---
    collectsChildInfo.addEventListener('change', (e) => {
        childInfoBlock.style.display = e.target.checked ? 'block' : 'none';
        updatePreview();
    });
    hasThirdParty.addEventListener('change', (e) => {
        thirdPartyBlock.style.display = e.target.checked ? 'block' : 'none';
        if (e.target.checked && thirdPartyItems.length === 0) {
            addThirdPartyItem();
        }
        updatePreview();
    });
    hasConsignment.addEventListener('change', (e) => {
        consignmentBlock.style.display = e.target.checked ? 'block' : 'none';
        if (e.target.checked && consignmentItems.length === 0) {
            addConsignmentItem();
        }
        updatePreview();
    });
    hasOverseasTransfer.addEventListener('change', (e) => {
        overseasBlock.style.display = e.target.checked ? 'block' : 'none';
        if (e.target.checked && overseasItems.length === 0) {
            addOverseasItem();
        }
        updatePreview();
    });
    usesCookies.addEventListener('change', (e) => {
        cookiesBlock.style.display = e.target.checked ? 'block' : 'none';
        updatePreview();
    });
    allowsBehavioralAd.addEventListener('change', (e) => {
        behavioralAdBlock.style.display = e.target.checked ? 'block' : 'none';
        updatePreview();
    });
    usesGenerativeAI.addEventListener('change', (e) => {
        generativeAiBlock.style.display = e.target.checked ? 'block' : 'none';
        updatePreview();
    });

    // --- STEP NAVIGATION ---
    function navigateToStep(step) {
        document.querySelector(`.step-content#step${currentStep}`).classList.remove('active');
        document.querySelector(`.step-indicator[data-step="${currentStep}"]`).classList.remove('active');
        
        currentStep = step;
        
        document.querySelector(`.step-content#step${currentStep}`).classList.add('active');
        document.querySelector(`.step-indicator[data-step="${currentStep}"]`).classList.add('active');

        const activeIndicator = document.querySelector(`.step-indicator[data-step="${currentStep}"]`);
        activeIndicator.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });

        btnPrev.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
        
        if (currentStep === totalSteps) {
            btnNext.innerText = '작성 완료';
            btnNext.classList.remove('btn-primary');
            btnNext.classList.add('btn-success');
        } else {
            btnNext.innerText = '다음 단계 ▶';
            btnNext.classList.remove('btn-success');
            btnNext.classList.add('btn-primary');
        }
    }

    btnNext.addEventListener('click', () => {
        if (currentStep < totalSteps) {
            document.querySelector(`.step-indicator[data-step="${currentStep}"]`).classList.add('completed');
            navigateToStep(currentStep + 1);
        } else {
            showToast('🎉 처리방침이 완벽히 작성되었습니다. 오른쪽 탭에서 다운로드하실 수 있습니다.');
        }
    });

    btnPrev.addEventListener('click', () => {
        if (currentStep > 1) {
            navigateToStep(currentStep - 1);
        }
    });

    // Stepper header direct clicking
    stepper.addEventListener('click', (e) => {
        const indicator = e.target.closest('.step-indicator');
        if (indicator) {
            const stepNum = parseInt(indicator.getAttribute('data-step'));
            navigateToStep(stepNum);
        }
    });

    // --- DYNAMIC REPEATERS RENDER ---
    
    // 1. Collection
    function renderCollectionItems() {
        collectionRepeater.innerHTML = '';
        collectionItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'repeater-item';
            
            let selectOptionsHtml = '';
            presetPurposes.forEach(p => {
                const isSelected = item.purpose === p;
                selectOptionsHtml += `<option value="${p}" ${isSelected ? 'selected' : ''}>${p}</option>`;
            });

            const showCustomInput = item.purpose === '기타 직접 입력';

            div.innerHTML = `
                <button class="repeater-remove" data-index="${index}" title="삭제">✕</button>
                <div class="form-group">
                    <label>수집 및 이용 목적</label>
                    <select class="input-purpose-select" data-index="${index}">
                        ${selectOptionsHtml}
                    </select>
                    <input type="text" class="input-purpose-custom" value="${item.customPurpose || ''}" 
                           placeholder="수집 및 이용 목적을 직접 입력하십시오." 
                           style="margin-top: 0.5rem; display: ${showCustomInput ? 'block' : 'none'};" data-index="${index}">
                </div>
                <div class="form-group horizontal">
                    <div>
                        <label>수집하는 개인정보 항목</label>
                        <input type="text" class="input-items-text" value="${item.items || ''}" 
                               placeholder="예: 성명, 이메일 주소, 휴대전화번호" data-index="${index}">
                    </div>
                    <div>
                        <label>보유 및 이용 기간</label>
                        <input type="text" class="input-period-text" value="${item.period || ''}" 
                               placeholder="예: 회원 탈퇴 시 즉시 파기" data-index="${index}">
                    </div>
                </div>
            `;
            collectionRepeater.appendChild(div);
        });
        bindRepeaterEvents('collection');
    }

    function addCollectionItem() {
        collectionItems.push({ purpose: '회원 가입 및 관리', customPurpose: '', items: '', period: '' });
        renderCollectionItems();
        updatePreview();
    }

    // 2. Third Party Provision
    function renderThirdPartyItems() {
        thirdPartyRepeater.innerHTML = '';
        thirdPartyItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'repeater-item';
            div.innerHTML = `
                <button class="repeater-remove" data-index="${index}" title="삭제">✕</button>
                <div class="form-group">
                    <label class="toggle-control">
                        <input type="checkbox" class="toggle-input input-tp-conditional" ${item.isConditional ? 'checked' : ''}>
                        <div class="toggle-switch"></div>
                        <span class="toggle-label" style="font-size: 0.85rem;"><strong>조건부 유형화</strong> 적용 (제공받는 자가 유동적인 경우 유형으로 기재)</span>
                    </label>
                </div>
                <div class="form-group horizontal">
                    <div>
                        <label class="label-receiver">${item.isConditional ? '제공받는 자의 유형' : '제공받는 자 (명칭)'}</label>
                        <input type="text" class="input-tp-receiver" value="${item.receiver}" placeholder="${item.isConditional ? '예: 배차 운송 기사' : '예: (주)한국신용인증'}">
                    </div>
                    <div class="tp-path-block" style="display: ${item.isConditional ? 'block' : 'none'};">
                        <label>실제 제공 대상 확인 경로</label>
                        <input type="text" class="input-tp-path" value="${item.path || ''}" placeholder="예: 앱 내 '이용기록 > 배차 정보'">
                    </div>
                    <div class="tp-normal-period-block" style="display: ${item.isConditional ? 'none' : 'block'}; flex: 1;">
                        <label>제3자의 보유 및 이용 기간</label>
                        <input type="text" class="input-tp-period" value="${item.period}" placeholder="예: 목적 달성 시 즉시 파기">
                    </div>
                </div>
                <div class="form-group horizontal">
                    <div>
                        <label>제3자 제공 목적</label>
                        <input type="text" class="input-tp-purpose" value="${item.purpose}" placeholder="예: 신용 보증 및 실명 확인">
                    </div>
                    <div>
                        <label>제공하는 개인정보 항목</label>
                        <input type="text" class="input-tp-items" value="${item.items}" placeholder="예: 성명, 주민등록번호">
                    </div>
                </div>
            `;
            thirdPartyRepeater.appendChild(div);
        });
        bindRepeaterEvents('thirdparty');
    }

    function addThirdPartyItem() {
        thirdPartyItems.push({ receiver: '', isConditional: false, path: '', purpose: '', items: '', period: '' });
        renderThirdPartyItems();
        updatePreview();
    }

    // 3. Consignment (위탁)
    function renderConsignmentItems() {
        consignmentRepeater.innerHTML = '';
        consignmentItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'repeater-item';
            div.innerHTML = `
                <button class="repeater-remove" data-index="${index}" title="삭제">✕</button>
                <div class="form-group">
                    <label class="toggle-control">
                        <input type="checkbox" class="toggle-input input-cs-conditional" ${item.isConditional ? 'checked' : ''}>
                        <div class="toggle-switch"></div>
                        <span class="toggle-label" style="font-size: 0.85rem;"><strong>조건부 유형화</strong> 적용 (수탁처가 자주 변경되는 경우)</span>
                    </label>
                </div>
                <div class="form-group horizontal">
                    <div>
                        <label class="label-consignee">${item.isConditional ? '수탁자 유형' : '수탁자명 (법인/개인 명칭)'}</label>
                        <input type="text" class="input-cs-consignee" value="${item.consignee}" placeholder="${item.isConditional ? '예: 주문 배송 대행점' : '예: (주)인포뱅크'}">
                    </div>
                    <div class="cs-path-block" style="display: ${item.isConditional ? 'block' : 'none'};">
                        <label>실제 수탁사 확인 경로</label>
                        <input type="text" class="input-cs-path" value="${item.path || ''}" placeholder="예: 마이페이지 > 배송 대행지 정보">
                    </div>
                </div>
                <div class="form-group">
                    <label>위탁하는 업무의 내용</label>
                    <input type="text" class="input-cs-work" value="${item.work}" placeholder="예: 알림톡 발송 및 고객 상담 대행, 상품 배송">
                </div>
            `;
            consignmentRepeater.appendChild(div);
        });
        bindRepeaterEvents('consignment');
    }

    function addConsignmentItem() {
        consignmentItems.push({ consignee: '', isConditional: false, path: '', work: '' });
        renderConsignmentItems();
        updatePreview();
    }

    // 4. Overseas Transfer
    function renderOverseasItems() {
        overseasRepeater.innerHTML = '';
        overseasItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'repeater-item';
            div.innerHTML = `
                <button class="repeater-remove" data-index="${index}" title="삭제">✕</button>
                <div class="form-group horizontal">
                    <div>
                        <label>이전받는 국가</label>
                        <input type="text" class="input-ov-country" value="${item.country}" placeholder="예: 미국">
                    </div>
                    <div>
                        <label>이전 방식 및 시기</label>
                        <input type="text" class="input-ov-method" value="${item.method}" placeholder="예: 서비스 이용 시 네트워크를 통해 수시 전송">
                    </div>
                </div>
                <div class="form-group horizontal">
                    <div>
                        <label>이전받는 자 (연락처)</label>
                        <input type="text" class="input-ov-receiver" value="${item.receiver}" placeholder="예: Amazon Web Services, Inc. (aws-korea@amazon.com)">
                    </div>
                    <div>
                        <label>이전 목적</label>
                        <input type="text" class="input-ov-purpose" value="${item.purpose}" placeholder="예: 클라우드 서버 데이터 보관 및 시스템 유지">
                    </div>
                </div>
                <div class="form-group horizontal">
                    <div>
                        <label>이전하는 개인정보 항목</label>
                        <input type="text" class="input-ov-items" value="${item.items}" placeholder="예: 회원가입 시 기재한 정보 일체">
                    </div>
                    <div>
                        <label>보유 및 이용 기간</label>
                        <input type="text" class="input-ov-period" value="${item.period}" placeholder="예: 회원 탈퇴 시 또는 목적 달성 시 즉시 파기">
                    </div>
                </div>
                <div class="form-group">
                    <label>이전 거부 방법 및 절차 (효과)</label>
                    <input type="text" class="input-ov-optout" value="${item.optout}" placeholder="예: 고객센터 이메일로 요청 시 즉시 해외 이전이 차단되나 서비스 제공이 불가능할 수 있음">
                </div>
            `;
            overseasRepeater.appendChild(div);
        });
        bindRepeaterEvents('overseas');
    }

    function addOverseasItem() {
        overseasItems.push({ country: '', method: '', receiver: '', purpose: '', items: '', period: '', optout: '' });
        renderOverseasItems();
        updatePreview();
    }

    // Bind event listeners to dynamic elements
    function bindRepeaterEvents(type) {
        if (type === 'collection') {
            const items = collectionRepeater.querySelectorAll('.repeater-item');
            items.forEach((item, index) => {
                const removeBtn = item.querySelector('.repeater-remove');
                removeBtn.addEventListener('click', () => {
                    collectionItems.splice(index, 1);
                    renderCollectionItems();
                    updatePreview();
                });

                const selectPurpose = item.querySelector('.input-purpose-select');
                const customInput = item.querySelector('.input-purpose-custom');
                
                selectPurpose.addEventListener('change', (e) => {
                    const selectedVal = e.target.value;
                    collectionItems[index].purpose = selectedVal;
                    
                    if (selectedVal === '기타 직접 입력') {
                        customInput.style.display = 'block';
                    } else {
                        customInput.style.display = 'none';
                        collectionItems[index].customPurpose = '';
                    }
                    updatePreview();
                });

                customInput.addEventListener('input', (e) => {
                    collectionItems[index].customPurpose = e.target.value;
                    updatePreview();
                });

                const inputItems = item.querySelector('.input-items-text');
                inputItems.addEventListener('input', (e) => {
                    collectionItems[index].items = e.target.value;
                    updatePreview();
                });

                const inputPeriod = item.querySelector('.input-period-text');
                inputPeriod.addEventListener('input', (e) => {
                    collectionItems[index].period = e.target.value;
                    updatePreview();
                });
            });
        }
        else if (type === 'thirdparty') {
            const items = thirdPartyRepeater.querySelectorAll('.repeater-item');
            items.forEach((item, index) => {
                const removeBtn = item.querySelector('.repeater-remove');
                removeBtn.addEventListener('click', () => {
                    thirdPartyItems.splice(index, 1);
                    renderThirdPartyItems();
                    updatePreview();
                });

                const conditionalToggle = item.querySelector('.input-tp-conditional');
                conditionalToggle.addEventListener('change', (e) => {
                    thirdPartyItems[index].isConditional = e.target.checked;
                    renderThirdPartyItems();
                    updatePreview();
                });

                item.querySelector('.input-tp-receiver').addEventListener('input', (e) => { thirdPartyItems[index].receiver = e.target.value; updatePreview(); });
                item.querySelector('.input-tp-purpose').addEventListener('input', (e) => { thirdPartyItems[index].purpose = e.target.value; updatePreview(); });
                item.querySelector('.input-tp-items').addEventListener('input', (e) => { thirdPartyItems[index].items = e.target.value; updatePreview(); });
                
                if (thirdPartyItems[index].isConditional) {
                    item.querySelector('.input-tp-path').addEventListener('input', (e) => { thirdPartyItems[index].path = e.target.value; updatePreview(); });
                } else {
                    item.querySelector('.input-tp-period').addEventListener('input', (e) => { thirdPartyItems[index].period = e.target.value; updatePreview(); });
                }
            });
        }
        else if (type === 'consignment') {
            const items = consignmentRepeater.querySelectorAll('.repeater-item');
            items.forEach((item, index) => {
                const removeBtn = item.querySelector('.repeater-remove');
                removeBtn.addEventListener('click', () => {
                    consignmentItems.splice(index, 1);
                    renderConsignmentItems();
                    updatePreview();
                });

                const conditionalToggle = item.querySelector('.input-cs-conditional');
                conditionalToggle.addEventListener('change', (e) => {
                    consignmentItems[index].isConditional = e.target.checked;
                    renderConsignmentItems();
                    updatePreview();
                });

                item.querySelector('.input-cs-consignee').addEventListener('input', (e) => { consignmentItems[index].consignee = e.target.value; updatePreview(); });
                item.querySelector('.input-cs-work').addEventListener('input', (e) => { consignmentItems[index].work = e.target.value; updatePreview(); });
                
                if (consignmentItems[index].isConditional) {
                    item.querySelector('.input-cs-path').addEventListener('input', (e) => { consignmentItems[index].path = e.target.value; updatePreview(); });
                }
            });
        }
        else if (type === 'overseas') {
            const items = overseasRepeater.querySelectorAll('.repeater-item');
            items.forEach((item, index) => {
                const removeBtn = item.querySelector('.repeater-remove');
                removeBtn.addEventListener('click', () => {
                    overseasItems.splice(index, 1);
                    renderOverseasItems();
                    updatePreview();
                });

                item.querySelector('.input-ov-country').addEventListener('input', (e) => { overseasItems[index].country = e.target.value; updatePreview(); });
                item.querySelector('.input-ov-method').addEventListener('input', (e) => { overseasItems[index].method = e.target.value; updatePreview(); });
                item.querySelector('.input-ov-receiver').addEventListener('input', (e) => { overseasItems[index].receiver = e.target.value; updatePreview(); });
                item.querySelector('.input-ov-purpose').addEventListener('input', (e) => { overseasItems[index].purpose = e.target.value; updatePreview(); });
                item.querySelector('.input-ov-items').addEventListener('input', (e) => { overseasItems[index].items = e.target.value; updatePreview(); });
                item.querySelector('.input-ov-period').addEventListener('input', (e) => { overseasItems[index].period = e.target.value; updatePreview(); });
                item.querySelector('.input-ov-optout').addEventListener('input', (e) => { overseasItems[index].optout = e.target.value; updatePreview(); });
            });
        }
    }

    btnAddCollection.addEventListener('click', addCollectionItem);
    btnAddThirdParty.addEventListener('click', addThirdPartyItem);
    btnAddConsignment.addEventListener('click', addConsignmentItem);
    btnAddOverseas.addEventListener('click', addOverseasItem);

    // --- TEMPLATE COMPILE LOGIC (WITH INFOGRAPHICS & EMBEDDED CSS) ---
    function compilePrivacyPolicy(format) {
        const bType = document.getElementById('businessType').value;
        const company = document.getElementById('companyName').value || '<개인정보처리자명>';
        const service = document.getElementById('serviceName').value || '<서비스명>';
        const url = document.getElementById('serviceUrl').value || '<홈페이지 URL>';
        const date = document.getElementById('effectiveDate').value || '2026년 06월 16일';
        const isFirst = document.getElementById('isFirstRevision').value === 'true';
        
        const childCollect = collectsChildInfo.checked;
        const childMethod = document.getElementById('childConsentMethod').value || '만 14세 미만 아동의 개인정보를 수집하지 않습니다.';
        
        const hasTp = hasThirdParty.checked;
        const hasCs = hasConsignment.checked;
        const hasOs = hasOverseasTransfer.checked;
        
        const useCookie = usesCookies.checked;
        const cookiePurp = document.getElementById('cookiePurpose').value || '이용자 편의 제공';
        const allowAd = allowsBehavioralAd.checked;
        const adProvider = document.getElementById('behavioralAdProvider').value || '기재 안 됨';
        
        const useAI = usesGenerativeAI.checked;
        const aiUse = document.getElementById('aiIntendedUse').value || '생성형 AI 서비스 지원';
        const aiPrompt = document.getElementById('aiCollectPrompt').value === 'true';
        const aiTrain = document.getElementById('aiTrainModel').value === 'true';
        const aiOptOut = document.getElementById('aiOptOutMethod').value || '설정에서 거부 가능';
        
        const officer = document.getElementById('officerName').value || '<성명>';
        const dept = document.getElementById('officerDept').value || '<부서명>';
        const email = document.getElementById('officerEmail').value || '<이메일>';
        const phone = document.getElementById('officerPhone').value || '<전화번호>';
        
        const secAd = document.getElementById('secAdmin').checked;
        const secTe = document.getElementById('secTech').checked;
        const secPh = document.getElementById('secPhys').checked;
        const revisions = document.getElementById('revisionHistory').value || '';
        const notifyMode = document.getElementById('changeNotifyMethod').value;

        // Dynamic pronouns mapping (법인 vs 개인 vs 단체)
        let legalSubject = '';
        let refName = '';
        
        if (bType === 'corporation') {
            legalSubject = `주식회사 ${company}(이하 "회사"라 함)`;
            refName = '회사';
        } else if (bType === 'individual') {
            legalSubject = `${company}(이하 "개인정보처리자"라 함)`;
            refName = '개인정보처리자';
        } else {
            legalSubject = `${company}(이하 "단체"라 함)`;
            refName = '단체';
        }

        // Compile items string to detect categories for labeling
        const allItemsJoined = collectionItems.map(item => item.items).join(', ');
        
        // Labeling conditions
        const isFinancialCollected = allItemsJoined.includes('신용카드') || allItemsJoined.includes('계좌') || allItemsJoined.includes('결제') || allItemsJoined.includes('거래');
        const isUniqueCollected = allItemsJoined.includes('주민등록번호') || allItemsJoined.includes('외국인등록번호') || allItemsJoined.includes('여권번호');
        
        const formattedDate = date.replace(/-/g, '. ');

        // HTML Helper functions
        const wrapH3 = (text) => format === 'html' ? `<h3 class="doc-h3">${text}</h3>` : format === 'markdown' ? `### ${text}\n` : `${text}\n`;
        const wrapP = (text) => format === 'html' ? `<p class="doc-p">${text}</p>` : `${text}\n\n`;

        let doc = '';

        // Title
        if (format === 'html') {
            doc += `<div class="doc-title">${company} 개인정보 처리방침</div>`;
        } else if (format === 'markdown') {
            doc += `# ${company} 개인정보 처리방침\n\n`;
        } else {
            doc += `[${company} 개인정보 처리방침]\n\n`;
        }

        doc += wrapP(`${legalSubject}은(는) 정보주체의 자유와 권리 보호를 위해 ｢개인정보 보호법｣ 및 관계 법령이 정한 바를 준수하여, 적법하게 개인정보를 처리하고 안전하게 관리하고 있습니다. 이에 ｢개인정보 보호법｣ 제30조에 따라 정보주체에게 개인정보의 처리와 보호에 관한 절차 및 기준을 안내하고, 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 하기 위하여 다음과 같이 개인정보 처리방침을 수립·공개합니다.`);

        // Section 1: 처리 목적, 항목 및 보유기간
        doc += wrapH3('1. 개인정보의 처리 목적, 처리하는 개인정보의 항목 및 보유 기간');
        doc += wrapP(`${refName}는 「개인정보 보호법」 제30조에 따라 정보주체의 개인정보를 서비스 제공을 위한 최소한의 범위에서 수집·이용하며, 다음의 목적 이외의 용도로는 처리하지 않습니다. 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.`);

        if (format === 'html') {
            doc += `<div class="doc-table-container"><table class="doc-table"><thead><tr><th>수집·이용 목적</th><th>개인정보 항목</th><th>보유 및 이용 기간</th></tr></thead><tbody>`;
            collectionItems.forEach(item => {
                const purposeName = item.purpose === '기타 직접 입력' ? (item.customPurpose || '미입력(기타)') : item.purpose;
                doc += `<tr><td><strong>${purposeName}</strong></td><td>${item.items || '미입력'}</td><td>${item.period || '미입력'}</td></tr>`;
            });
            doc += `</tbody></table></div>`;
        } else if (format === 'markdown') {
            doc += `| 수집·이용 목적 | 개인정보 항목 | 보유 및 이용 기간 |\n| :--- | :--- | :--- |\n`;
            collectionItems.forEach(item => {
                const purposeName = item.purpose === '기타 직접 입력' ? (item.customPurpose || '미입력(기타)') : item.purpose;
                doc += `| **${purposeName}** | ${item.items || '미입력'} | ${item.period || '미입력'} |\n`;
            });
            doc += `\n`;
        } else {
            collectionItems.forEach(item => {
                const purposeName = item.purpose === '기타 직접 입력' ? (item.customPurpose || '미입력(기타)') : item.purpose;
                doc += `- 목적: ${purposeName} / 항목: ${item.items || '미입력'} / 기간: ${item.period || '미입력'}\n`;
            });
            doc += `\n`;
        }

        // Statutory Retention Periods
        doc += wrapP(`또한, 개인정보 보유기간의 경과 또는 처리목적 달성 등 개인정보가 불필요하게 되었음에도 불구하고 다른 법령에 따라 개인정보를 계속 보존하여야 하는 경우에는, 해당 개인정보를 별도의 데이터베이스(DB)로 옮기거나 보관장소를 달리하여 보존합니다. 관련 법령에 따른 보존 기간은 다음과 같습니다.`);
        if (format === 'html') {
            doc += `<div class="doc-table-container"><table class="doc-table"><thead><tr><th>근거 법령</th><th>보존 대상 기록 및 정보 항목</th><th>보존 기간</th></tr></thead><tbody>
                <tr><td><strong>전자상거래 등에서의 소비자보호에 관한 법률</strong></td><td>계약 또는 청약철회 등에 관한 기록</td><td><strong>5년</strong></td></tr>
                <tr><td><strong>전자상거래 등에서의 소비자보호에 관한 법률</strong></td><td>대금결제 및 재화 등의 공급에 관한 기록</td><td><strong>5년</strong></td></tr>
                <tr><td><strong>전자상거래 등에서의 소비자보호에 관한 법률</strong></td><td>소비자의 불만 또는 분쟁처리에 관한 기록</td><td><strong>3년</strong></td></tr>
                <tr><td><strong>전자상거래 등에서의 소비자보호에 관한 법률</strong></td><td>표시·광고에 관한 기록</td><td><strong>6개월</strong></td></tr>
                <tr><td><strong>통신비밀보호법</strong></td><td>서비스 이용기록, 접속 로그, 접속 IP 정보</td><td><strong>3개월</strong></td></tr>
            </tbody></table></div>`;
        } else if (format === 'markdown') {
            doc += `| 근거 법령 | 보존 대상 기록 및 정보 항목 | 보존 기간 |\n| :--- | :--- | :--- |\n| **전자상거래 등에서의 소비자보호에 관한 법률** | 계약 또는 청약철회 등에 관한 기록 | **5년** |\n| **전자상거래 등에서의 소비자보호에 관한 법률** | 대금결제 및 재화 등의 공급에 관한 기록 | **5년** |\n| **전자상거래 등에서의 소비자보호에 관한 법률** | 소비자의 불만 또는 분쟁처리에 관한 기록 | **3년** |\n| **전자상거래 등에서의 소비자보호에 관한 법률** | 표시·광고에 관한 기록 | **6개월** |\n| **통신비밀보호법** | 서비스 이용기록, 접속 로그, 접속 IP 정보 | **3개월** |\n\n`;
        } else {
            doc += `- 전자상거래 등에서의 소비자보호에 관한 법률 (계약 또는 청약철회 기록: 5년, 대금결제 및 재화 공급 기록: 5년, 소비자 불만 및 분쟁처리 기록: 3년, 표시/광고 기록: 6개월)\n- 통신비밀보호법 (서비스 이용기록, 접속 로그, 접속 IP 정보: 3개월)\n\n`;
        }

        // Section 2: 아동 정보
        doc += wrapH3('2. 만 14세 미만 아동의 개인정보 처리에 관한 사항');
        if (childCollect) {
            doc += wrapP(`${refName}는 만 14세 미만 아동의 개인정보를 수집하는 경우 법정대리인의 동의를 받으며, 다음과 같은 방법으로 확인하고 있습니다:\n${childConsentMethod}`);
        } else {
            doc += wrapP(`${refName}는 만 14세 미만 아동의 개인정보를 수집·처리하지 않고 있습니다. 만약 가입 과정에서 아동의 개인정보가 확인될 경우 지체 없이 파기합니다.`);
        }

        // Section 3: 제3자 제공
        doc += wrapH3('3. 개인정보의 제3자 제공에 관한 사항');
        if (hasTp && thirdPartyItems.length > 0) {
            doc += wrapP(`${refName}는 정보주체의 동의가 있거나 법률의 특별한 규정 등 「개인정보 보호법」 제17조 및 제18조에 해당하는 경우에만 개인정보를 제3자에게 제공합니다.`);
            
            const hasConditionalTP = thirdPartyItems.some(item => item.isConditional);
            if (hasConditionalTP) {
                doc += wrapP(`※ <strong>주의 (2026년 작성지침 반영)</strong>: ${refName}는 제공받는 자가 유동적이고 빈번하게 변하는 항목에 대해서는 제공받는 자를 유형화하여 기재하고, 실제 제공 대상은 서비스 내 지정된 확인 경로를 통해 실시간으로 확인할 수 있도록 조치하고 있습니다.`);
            }

            if (format === 'html') {
                doc += `<div class="doc-table-container"><table class="doc-table"><thead><tr><th>제공받는 자</th><th>제공 목적</th><th>제공하는 항목</th><th>보유 및 이용 기간 (확인경로)</th></tr></thead><tbody>`;
                thirdPartyItems.forEach(item => {
                    const receiverDisplay = item.isConditional ? `<strong>[유형]</strong> ${item.receiver || '미입력'}` : (item.receiver || '미입력');
                    const periodDisplay = item.isConditional ? `실제 대상 확인 경로:<br><small>${item.path || '미입력'}</small>` : (item.period || '미입력');
                    doc += `<tr><td>${receiverDisplay}</td><td>${item.purpose || '미입력'}</td><td>${item.items || '미입력'}</td><td>${periodDisplay}</td></tr>`;
                });
                doc += `</tbody></table></div>`;
            } else if (format === 'markdown') {
                doc += `| 제공받는 자 | 제공 목적 | 제공하는 항목 | 보유 및 이용 기간 (확인경로) |\n| :--- | :--- | :--- | :--- |\n`;
                thirdPartyItems.forEach(item => {
                    const receiverDisplay = item.isConditional ? `[유형] ${item.receiver || '미입력'}` : (item.receiver || '미입력');
                    const periodDisplay = item.isConditional ? `확인경로: ${item.path || '미입력'}` : (item.period || '미입력');
                    doc += `| ${receiverDisplay} | ${item.purpose || '미입력'} | ${item.items || '미입력'} | ${periodDisplay} |\n`;
                });
                doc += `\n`;
            } else {
                thirdPartyItems.forEach(item => {
                    const receiverDisplay = item.isConditional ? `[유형] ${item.receiver}` : item.receiver;
                    const periodDisplay = item.isConditional ? `확인경로: ${item.path}` : item.period;
                    doc += `- 제공받는 자: ${receiverDisplay} / 목적: ${item.purpose} / 항목: ${item.items} / 기간: ${periodDisplay}\n`;
                });
                doc += `\n`;
            }
        } else {
            doc += wrapP(`${refName}는 정보주체의 개인정보를 제3자에게 제공하지 않고 있습니다. 당초 수집 목적 범위 내에서만 처리합니다.`);
        }

        // Section 4: 위탁
        doc += wrapH3('4. 개인정보 처리 위탁에 관한 사항');
        if (hasCs && consignmentItems.length > 0) {
            doc += wrapP(`${refName}는 원활한 업무 처리를 위하여 다음과 같이 개인정보 처리 업무를 외부에 위탁하고 있습니다.`);
            
            const hasConditionalCS = consignmentItems.some(item => item.isConditional);
            if (hasConditionalCS) {
                doc += wrapP(`※ <strong>주의 (2026년 작성지침 반영)</strong>: ${refName}는 수탁자가 빈번하게 변동되는 업무 위탁에 대해 수탁자를 유형화하여 기재하고, 실제 수탁사 목록은 안내된 내부 확인 경로를 통해 확인하실 수 있습니다.`);
            }

            if (format === 'html') {
                doc += `<div class="doc-table-container"><table class="doc-table"><thead><tr><th>수탁자</th><th>위탁 업무 내용</th><th>실제 수탁사 확인 경로 (해당 시)</th></tr></thead><tbody>`;
                consignmentItems.forEach(item => {
                    const consigneeDisplay = item.isConditional ? `<strong>[유형]</strong> ${item.consignee || '미입력'}` : (item.consignee || '미입력');
                    const pathDisplay = item.isConditional ? `${item.path || '미입력'}` : `-`;
                    doc += `<tr><td>${consigneeDisplay}</td><td>${item.work || '미입력'}</td><td>${pathDisplay}</td></tr>`;
                });
                doc += `</tbody></table></div>`;
            } else if (format === 'markdown') {
                doc += `| 수탁자 | 위탁 업무 내용 | 실제 수탁사 확인 경로 (해당 시) |\n| :--- | :--- | :--- |\n`;
                consignmentItems.forEach(item => {
                    const consigneeDisplay = item.isConditional ? `[유형] ${item.consignee || '미입력'}` : (item.consignee || '미입력');
                    const pathDisplay = item.isConditional ? `${item.path || '미입력'}` : `-`;
                    doc += `| ${consigneeDisplay} | ${item.work || '미입력'} | ${pathDisplay} |\n`;
                });
                doc += `\n`;
            } else {
                consignmentItems.forEach(item => {
                    const consigneeDisplay = item.isConditional ? `[유형] ${item.consignee}` : item.consignee;
                    const pathDisplay = item.isConditional ? ` (확인경로: ${item.path})` : '';
                    doc += `- 수탁자: ${consigneeDisplay}${pathDisplay} / 업무: ${item.work}\n`;
                });
                doc += `\n`;
            }
            doc += wrapP(`${refName}는 위탁계약 체결 시 「개인정보 보호법」 제26조에 따라 위탁업무 수행목적 외 개인정보 처리금지, 기술적·관리적 보호조치, 재위탁 제한, 수탁자에 대한 관리·감독, 손해배상 등 책임에 관한 사항을 계약서 등 문서에 명시하고, 수탁자가 개인정보를 안전하게 처리하는지를 감독하고 있습니다.`);
        } else {
            doc += wrapP(`${refName}는 외부 업체에 이용자의 개인정보 처리를 위탁하고 있지 않습니다.`);
        }

        // Section 5: 국외 이전
        doc += wrapH3('5. 개인정보의 국외 수집 및 이전에 관한 사항');
        if (hasOs && overseasItems.length > 0) {
            doc += wrapP(`${refName}는 국외에서 수집되거나 국외로 이전(보관, 위탁, 제공 등)되는 개인정보에 대하여 정보주체가 이를 명확히 인지할 수 있도록 다음과 같이 조치하고 있습니다.`);
            
            if (format === 'html') {
                doc += `<div class="doc-table-container"><table class="doc-table"><thead><tr><th>이전 국가 / 받는 자</th><th>이전 방식 및 시기</th><th>이전 목적 / 항목</th><th>보유 기간 / 거부 방법</th></tr></thead><tbody>`;
                overseasItems.forEach(item => {
                    doc += `<tr>
                        <td><strong>${item.country || '미입력'}</strong><br>${item.receiver || '미입력'}</td>
                        <td>${item.method || '미입력'}</td>
                        <td><strong>목적:</strong> ${item.purpose || '미입력'}<br><strong>항목:</strong> ${item.items || '미입력'}</td>
                        <td><strong>기간:</strong> ${item.period || '미입력'}<br><strong>거부:</strong> ${item.optout || '미입력'}</td>
                    </tr>`;
                });
                doc += `</tbody></table></div>`;
            } else if (format === 'markdown') {
                doc += `| 이전 국가 / 받는 자 | 이전 방식 및 시기 | 이전 목적 / 항목 | 보유 기간 / 거부 방법 |\n| :--- | :--- | :--- | :--- |\n`;
                overseasItems.forEach(item => {
                    doc += `| **${item.country || '미입력'}** / ${item.receiver || '미입력'} | ${item.method || '미입력'} | 목적: ${item.purpose || '미입력'}<br>항목: ${item.items || '미입력'} | 기간: ${item.period || '미입력'}<br>거부: ${item.optout || '미입력'} |\n`;
                });
                doc += `\n`;
            } else {
                overseasItems.forEach(item => {
                    doc += `- 국가: ${item.country} / 수탁자: ${item.receiver} / 방식: ${item.method} / 목적: ${item.purpose} / 항목: ${item.items} / 기간: ${item.period} / 거부: ${item.optout}\n`;
                });
                doc += `\n`;
            }
        } else {
            doc += wrapP(`${refName}는 국외에서 직접 개인정보를 수집하거나 해외 리전 등에 이전을 수행하고 있지 않습니다.`);
        }

        // Section 6: 파기 절차 및 방법
        doc += wrapH3('6. 개인정보의 파기 절차 및 방법에 관한 사항');
        doc += wrapP(`① ${refName}는 개인정보 보유기간의 경과, 처리 목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 해당 개인정보를 파기합니다.
② 정보주체로부터 동의받은 개인정보 보유기간이 경과하거나 처리 목적이 달성되었음에도 불구하고 다른 법령에 따라 개인정보를 계속 보존하여야 하는 경우에는, 해당 개인정보를 별도의 데이터베이스(DB)로 옮기거나 보관장소를 달리하여 보존합니다.
③ 파기 절차는 파기 사유가 발생한 개인정보를 선정하고, ${refName}의 개인정보 보호책임자의 승인을 받아 안전하게 파기하는 절차를 따릅니다.
④ 전자적 파일 형태의 정보는 기록을 재생할 수 없는 기술적 방법을 사용하여 파기하며, 종이 문서에 기록된 개인정보는 분쇄기로 분쇄하거나 소각하여 파기합니다.`);

        // Section 7: 자동 수집
        doc += wrapH3('7. 개인정보 자동 수집 장치의 설치·운영 및 거부에 관한 사항');
        if (useCookie) {
            doc += wrapP(`${refName}는 이용자에게 편리한 웹사이트 환경을 제공하고 로그인 상태 유지를 돕기 위해 쿠키(cookie) 등을 사용해 이용자의 접속정보를 수집합니다.
- 쿠키의 설치/운영 목적: ${cookiePurp}
- 쿠키 거부 방법: 이용자는 웹 브라우저의 옵션을 설정함으로써 모든 쿠키를 허용하거나, 쿠키가 저장될 때마다 확인을 거치거나, 모든 쿠키의 저장을 거부할 수 있습니다.
  * Chrome: 설정 > 개인정보 및 보안 > 서드파티 쿠키 > '서드파티 쿠키 차단' 선택 (또는 우측 상단 '⋮' > 새 시크릿 창 선택)
  * Edge: 설정 > 쿠키 및 사이트 권한 > 쿠키 및 사이트 데이터 관리 및 삭제 > '차단' 또는 '제3자 쿠키 차단' 선택
  * Safari: 설정 > 개인정보 보호 > '모든 쿠키 차단' 선택 (모바일: 설정 > 앱 > Safari > 고급 > 모든 쿠키 차단)
  * Mobile Chrome: 모바일 브라우저 우측 상단 '⁝' 선택 > 새 시크릿 탭`);
            
            if (allowAd) {
                doc += wrapP(`※ <strong>제3자 행태정보 맞춤형 광고 수집 허용 안내 (2026년 작성지침 반영)</strong>: ${refName}는 이용자에게 맞춤형 온라인 광고를 제공하기 위해 제3자가 웹 브라우저 쿠키 등을 통해 행태정보를 수집하도록 허용하고 있습니다.
- 행태정보 수집 주체: ${adProvider}
- 수집하는 행태정보 항목: 이용자의 웹사이트 방문 및 활동 이력, 검색 이력 등
- 거부 및 설정 방법:
  * 웹 브라우저: 웹 브라우저의 서드파티 쿠키 차단 설정을 통해 맞춤형 광고를 일괄 거부할 수 있습니다.
  * 스마트폰 OS 설정:
    - Android: 설정 > 보안 및 개인정보 보호 > 개인정보 보호 > 광고 > '광고 ID 재설정' 또는 '광고 ID 삭제' 선택
    - iOS: 설정 > 개인정보 보호 및 보안 > 추적 > '앱이 추적을 요청하도록 허용' 비활성화 선택`);
            }
        } else {
            doc += wrapP(`${refName}는 이용자의 접속 정보를 자동으로 수집하는 쿠키(cookie) 등을 사용하지 않습니다.`);
        }

        // Section 8: 안전성 확보 조치
        doc += wrapH3('8. 개인정보의 안전성 확보조치에 관한 사항');
        doc += wrapP(`${refName}는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고 있습니다.`);
        
        let secArr = [];
        if (secAd) secArr.push(`- 관리적 조치: 개인정보 내부관리계획 수립·시행, 정기적인 임직원 대상 보안 교육 실시 등`);
        if (secTe) secArr.push(`- 기술적 조치: 개인정보 처리시스템 등의 접근권한 관리, 비밀번호 및 고유식별정보의 암호화 저장, 침입차단시스템 및 백신 프로그램 운영 등`);
        if (secPh) secArr.push(`- 물리적 조치: 전산실 및 자료보관실 등 비인가자의 출입을 통제하는 통제구역 지정 및 시건장치 설치 등`);
        
        if (format === 'html') {
            doc += `<ul class="doc-list">`;
            secArr.forEach(sec => doc += `<li>${sec.substring(2)}</li>`);
            doc += `</ul>`;
        } else {
            secArr.forEach(sec => doc += `${sec}\n`);
            doc += `\n`;
        }

        // Section 9: 권리 의무 및 행사방법
        doc += wrapH3('9. 정보주체와 법정대리인의 권리·의무 및 행사방법');
        doc += wrapP(`① 정보주체는 ${refName}에 대해 언제든지 개인정보 열람·동의철회·정정·삭제·처리정지 요구 등의 권리를 행사할 수 있습니다.
※ 14세 미만 아동의 권리 행사는 법정대리인이 직접 해야 하며, 14세 이상의 미성년자인 정보주체는 본인이 직접 권리를 행사하거나 법정대리인을 통하여 행사할 수 있습니다.
② 권리 행사는 ${refName}에 대해 서면, 이메일, 모사전송(FAX) 등을 통하여 하실 수 있으며 ${refName}는 이에 대해 지체 없이 조치하겠습니다.
③ 권리 행사는 정보주체의 법정대리인이나 위임을 받은 자 등 대리인을 통하여 하실 수 있습니다. 이 경우 "개인정보 처리 방법에 관한 고시" 별지 제11호 서식에 따른 위임장을 제출하셔야 합니다.
④ 정보주체는 아래의 부서 및 연락처를 통해 개인정보 권리 행사 청구를 접수하고 문의하실 수 있습니다.
- **개인정보 권리 행사 청구 접수·처리 부서**
  * 부서명: ${dept}
  * 연락처: ${phone} (이메일: ${email})
⑤ 개인정보 열람 및 처리정지 요구는 「개인정보 보호법」 제35조제4항 및 제37조제2항에 의하여 정보주체의 권리가 제한될 수 있습니다.`);

        // Section 10: 보호 책임자
        doc += wrapH3('10. 개인정보 보호책임자에 관한 사항');
        doc += wrapP(`${refName}는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.

- 개인정보 보호책임자
  * 성명: ${officer}
  * 부서 및 직책: ${dept}
  * 연락처: ${phone} (이메일: ${email})

정보주체께서는 ${refName}의 서비스를 이용하시면서 발생한 모든 개인정보 보호 관련 문의, 불만 처리, 피해 구제 등에 관한 사항을 개인정보 보호책임자 및 담당부서로 문의하실 수 있습니다. ${refName}는 정보주체의 문의에 대해 지체 없이 답변 및 처리해드릴 것입니다.`);

        // Section 11: 권익 침해 구제
        doc += wrapH3('11. 정보주체의 권익침해에 대한 구제방법');
        doc += wrapP(`이용자는 아래의 기관에 개인정보 침해에 대한 피해구제, 상담 등을 신청하실 수 있습니다. (${refName}와는 별개의 독립된 기관입니다.)
- 개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)
- 개인정보침해신고센터: 118 (privacy.kisa.or.kr)
- 대검찰청 사이버수사과: 1301 (www.spo.go.kr)
- 경찰청 사이버수사국: 182 (ecrm.cyber.go.kr)`);

        // Section 12: 방침 변경
        doc += wrapH3('12. 개인정보 처리방침의 변경에 관한 사항');
        if (isFirst) {
            doc += wrapP(`① 이 개인정보 처리방침은 ${formattedDate}부터 적용되며, 본 방침은 최초로 제정 및 공개되는 방침입니다.`);
        } else {
            doc += wrapP(`① 이 개인정보 처리방침은 ${formattedDate}부터 적용됩니다.`);
            if (revisions) {
                doc += wrapP(`② 이전의 개인정보 처리방침 개정 이력은 다음과 같습니다 (아래에서 해당 버전을 선택하여 열람하실 수 있습니다):\n${revisions}`);
            }
        }

        // Notify method info based on 2026 guidelines
        if (notifyMode === 'both') {
            doc += wrapP(`※ <strong>변경 안내 (2026년 가이드라인 적용)</strong>: ${refName}는 방침의 중대한 변경이 있을 경우 개정 시행 전에 변경 전후 내용을 명확히 대조하는 신구 대조표(대조표)를 공지사항 등을 통해 공개하고 안내하고 있습니다.`);
        } else if (notifyMode === 'minor_4weeks') {
            doc += wrapP(`※ <strong>변경 안내 (2026년 가이드라인 적용)</strong>: 이용자의 권리에 미치는 영향이 경미한 사항(수시로 변경되는 동일 업무의 위탁 수탁사 등)에 대해서는 신속한 현행화를 위해 약 4주 주기로 변경사항을 모아서 모아 공지하고 있습니다.`);
        } else {
            doc += wrapP(`${refName}는 개인정보 처리방침의 개정이 있는 경우 시행 최소 7일 전 공지사항을 통해 고지하고 있습니다.`);
        }

        // --- APPENDIX ---
        if (useAI) {
            doc += `<hr style="margin: 2rem 0; border: 0; border-top: 1px solid var(--border-color);">`;
            if (format === 'html') {
                doc += `<h3 class="doc-h3">부록 1. 생성형 인공지능(AI) 서비스 처리방침 부록</h3>`;
            } else if (format === 'markdown') {
                doc += `## 부록 1. 생성형 인공지능(AI) 서비스 처리방침 부록\n\n`;
            } else {
                doc += `[부록 1. 생성형 인공지능(AI) 서비스 처리방침 부록]\n\n`;
            }
            
            doc += wrapP(`${refName}가 제공하는 생성형 AI 서비스는 아래와 같은 기준으로 이용자의 데이터를 수집, 이용 및 관리하고 있습니다.
- AI 서비스 용례 (Intended Use): ${aiUse}
- 프롬프트 및 결과물 수집 여부: ${aiPrompt ? '서비스 모니터링 및 대화 세션 유지를 위해 수집·저장함' : '답변 생성 후 즉시 파기하며 수집하지 않음'}
- 인공지능 모델 학습(Fine-tuning 등) 활용 여부: ${aiTrain ? '서비스 성능 향상 및 인공지능 모델 고도화 추가 학습 데이터로 활용될 수 있음' : '이용자가 입력한 프롬프트는 AI 모델 추가 학습에 절대 활용하지 않음'}
- 학습 거부권(Opt-out) 행사 절차: 정보주체는 ${refName}가 제공하는 AI 서비스 학습 데이터로 자신의 입력정보가 활용되는 것을 원치 않는 경우, 다음과 같은 경로로 거부(Opt-out)권을 요청할 수 있으며 ${refName}는 이를 즉각 배제합니다:\n${aiOptOut}`);
        }

        return doc;
    }

    // Dynamic style block for exported/standalone HTML
    const standaloneHtmlStyles = `
    body {
        font-family: 'Noto Sans KR', sans-serif, -apple-system;
        padding: 40px 20px;
        max-width: 800px;
        margin: 0 auto;
        line-height: 1.8;
        color: #1e293b;
        background: #ffffff;
    }
    .doc-title {
        font-size: 1.6rem;
        font-weight: 700;
        text-align: center;
        margin-bottom: 2rem;
        padding-bottom: 0.8rem;
        border-bottom: 2.5px solid #4f46e5;
        color: #0f172a;
    }
    .labeling-section {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 18px;
        margin-bottom: 2.5rem;
    }
    .labeling-title {
        font-size: 0.85rem;
        font-weight: 700;
        color: #4f46e5;
        margin-bottom: 12px;
    }
    .labeling-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
        gap: 10px;
    }
    .label-badge {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
    }
    .label-badge-icon {
        font-size: 1.5rem;
        margin-bottom: 4px;
    }
    .label-badge-name {
        font-size: 0.75rem;
        font-weight: 700;
        color: #0f172a;
    }
    .label-badge-status {
        font-size: 0.65rem;
        margin-top: 4px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 10px;
    }
    .label-status-yes {
        background: rgba(16, 185, 129, 0.15);
        color: #059669;
        border: 1px solid rgba(16, 185, 129, 0.25);
    }
    .label-status-no {
        background: rgba(100, 116, 139, 0.08);
        color: #64748b;
        border: 1px solid rgba(100, 116, 139, 0.15);
    }
    .doc-h3 {
        font-size: 1.15rem;
        font-weight: 700;
        margin-top: 2rem;
        margin-bottom: 12px;
        color: #4f46e5;
        border-left: 4px solid #4f46e5;
        padding-left: 10px;
    }
    .doc-p {
        margin-bottom: 12px;
        text-align: justify;
        color: #334155;
    }
    .doc-table-container {
        overflow-x: auto;
        margin: 1.5rem 0;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
    }
    .doc-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.85rem;
    }
    .doc-table th {
        background: #f1f5f9;
        color: #0f172a;
        font-weight: 600;
        text-align: left;
        padding: 10px 12px;
        border-bottom: 1px solid #e2e8f0;
    }
    .doc-table td {
        padding: 10px 12px;
        border-bottom: 1px solid #e2e8f0;
        color: #334155;
    }
    .doc-table tr:last-child td {
        border-bottom: none;
    }
    .doc-list {
        margin-left: 20px;
        margin-bottom: 12px;
    }
    .doc-list li {
        margin-bottom: 6px;
    }
    hr {
        border: 0;
        border-top: 1px solid #e2e8f0;
    }
    `;

    function updatePreview() {
        if (activeTab === 'html') {
            const htmlContent = compilePrivacyPolicy('html');
            previewBody.innerHTML = htmlContent;
        } else if (activeTab === 'txt') {
            const txtContent = compilePrivacyPolicy('txt');
            previewBody.innerHTML = `<pre style="white-space: pre-wrap; font-family: monospace; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">${txtContent}</pre>`;
        } else if (activeTab === 'markdown') {
            const mdContent = compilePrivacyPolicy('markdown');
            previewBody.innerHTML = `<pre style="white-space: pre-wrap; font-family: monospace; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">${mdContent}</pre>`;
        }

        const dateInput = document.getElementById('effectiveDate').value || '2026-06-16';
        const formattedDate = dateInput.replace(/-/g, '');
        const extension = activeTab === 'markdown' ? 'md' : activeTab === 'html' ? 'html' : 'txt';
        previewFilename.innerText = `개인정보처리방침_${formattedDate}.${extension}`;
    }

    // --- TAB SWITCH ACTIONS ---
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTab = btn.getAttribute('data-tab');
            updatePreview();
        });
    });

    // --- BUTTON ACTIONS: COPY & DOWNLOAD ---
    function showToast(message = '복사되었습니다!') {
        toast.innerText = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    btnCopy.addEventListener('click', () => {
        let textToCopy = '';
        if (activeTab === 'html') {
            textToCopy = `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <title>${document.getElementById('companyName').value || '회사'} 개인정보 처리방침</title>
    <style>
        ${standaloneHtmlStyles}
    </style>
</head>
<body>
${compilePrivacyPolicy('html')}
</body>
</html>`;
        } else if (activeTab === 'txt') {
            textToCopy = compilePrivacyPolicy('txt');
        } else {
            textToCopy = compilePrivacyPolicy('markdown');
        }

        navigator.clipboard.writeText(textToCopy).then(() => {
            const toastMsg = activeTab === 'html' ? '📋 HTML 소스코드(스타일 포함)가 복사되었습니다.' : '📋 클립보드에 텍스트가 복사되었습니다.';
            showToast(toastMsg);
        }).catch(err => {
            console.error('Copy failed: ', err);
            showToast('복사 실패. 수동으로 복사해주십시오.');
        });
    });

    btnDownload.addEventListener('click', () => {
        let content = '';
        let mimeType = 'text/plain';
        const dateInput = document.getElementById('effectiveDate').value || '2026-06-16';
        const formattedDate = dateInput.replace(/-/g, '');
        let filename = `개인정보처리방침_${formattedDate}.txt`;

        if (activeTab === 'html') {
            content = `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${document.getElementById('companyName').value || '회사'} 개인정보 처리방침</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet">
    <style>
        ${standaloneHtmlStyles}
    </style>
</head>
<body>
${compilePrivacyPolicy('html')}
</body>
</html>`;
            mimeType = 'text/html';
            filename = `개인정보처리방침_${formattedDate}.html`;
        } else if (activeTab === 'txt') {
            content = compilePrivacyPolicy('txt');
            filename = `개인정보처리방침_${formattedDate}.txt`;
        } else {
            content = compilePrivacyPolicy('markdown');
            filename = `개인정보처리방침_${formattedDate}.md`;
        }

        const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('📥 파일이 다운로드되었습니다.');
    });

    // --- FORM CHANGE LISTENERS FOR LIVE PREVIEW ---
    const formInputs = [
        'businessType', 'companyName', 'serviceName', 'serviceUrl', 'effectiveDate', 
        'isFirstRevision', 'childConsentMethod', 'cookiePurpose', 
        'behavioralAdProvider', 'aiIntendedUse', 'aiCollectPrompt', 
        'aiTrainModel', 'aiOptOutMethod', 'officerName', 'officerDept', 
        'officerEmail', 'officerPhone', 'secAdmin', 'secTech', 
        'secPhys', 'revisionHistory', 'changeNotifyMethod'
    ];

    formInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', updatePreview);
            element.addEventListener('change', updatePreview);
        }
    });

    // --- INITIAL RENDER ---
    renderCollectionItems();
    renderThirdPartyItems();
    renderConsignmentItems();
    renderOverseasItems();
    
    // Set current date to form
    const today = new Date().toISOString().substring(0, 10);
    document.getElementById('effectiveDate').value = today;

    updatePreview();
});
