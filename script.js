
document.addEventListener('DOMContentLoaded', function() {
  const drawButton = document.getElementById('drawButton');
  const resetButton = document.getElementById('resetButton');
  const resultContainer = document.getElementById('result');
  const selectedNumbersContainer = document.getElementById('selectedNumbers');
  const historyList = document.getElementById('historyList');
  const clearHistoryButton = document.getElementById('clearHistoryButton');

  drawButton.addEventListener('click', drawCleaningDuty);
  resetButton.addEventListener('click', resetLottery);
  clearHistoryButton.addEventListener('click', clearHistory);

  // 페이지 로드 시 히스토리 표시
  displayHistory();

  async function drawCleaningDuty() {
    // 로딩 알림 표시
    Swal.fire({
      title: '추첨 중...',
      html: '<div class="d-flex justify-content-center"><div class="spinner-border text-primary" role="status"></div></div>',
      showConfirmButton: false,
      allowOutsideClick: false,
      timer: 1500
    });

    // 1부터 25까지의 숫자 배열 생성
    const numbers = Array.from({length: 25}, (_, i) => i + 1);
    
    // 배열을 섞어서 랜덤하게 만들기 (Fisher-Yates 셔플 알고리즘)
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    
    // 처음 5개 숫자 선택
    const selectedNumbers = numbers.slice(0, 5);
    
    // 숫자를 오름차순으로 정렬
    selectedNumbers.sort((a, b) => a - b);
    
    // 1.5초 후 결과 표시
    setTimeout(async () => {
      await Swal.close();
      
      // 결과 표시
      displayResults(selectedNumbers);
      
      // 결과를 히스토리에 저장
      saveToHistory(selectedNumbers);
      
      // 버튼 상태 변경
      drawButton.style.display = 'none';
      resetButton.style.display = 'inline-block';
      
      // 성공 알림
      Swal.fire({
        title: '추첨 완료!',
        html: `<p class="mb-3">선택된 청소당번</p>
               <div class="d-flex justify-content-center gap-2 flex-wrap">
                 ${selectedNumbers.map(num => 
                   `<span class="badge bg-primary rounded-pill fs-6 px-3 py-2">${num}번</span>`
                 ).join('')}
               </div>`,
        icon: 'success',
        confirmButtonText: '확인',
        confirmButtonColor: '#667eea',
        timer: 3000
      });
    }, 1500);
  }

  function displayResults(numbers) {
    // 기존 결과 지우기
    selectedNumbersContainer.innerHTML = '';
    
    // 각 숫자를 순차적으로 표시 (애니메이션 효과)
    numbers.forEach((number, index) => {
      setTimeout(() => {
        const numberElement = document.createElement('div');
        numberElement.className = 'number';
        numberElement.textContent = number + '번';
        selectedNumbersContainer.appendChild(numberElement);
      }, index * 200); // 200ms 간격으로 표시
    });
    
    // 결과 컨테이너 표시
    resultContainer.classList.add('show');
  }

  function resetLottery() {
    // 결과 숨기기
    resultContainer.classList.remove('show');
    
    // 버튼 상태 초기화
    drawButton.style.display = 'inline-block';
    resetButton.style.display = 'none';
    
    // 결과 내용 지우기
    setTimeout(() => {
      selectedNumbersContainer.innerHTML = '';
    }, 300);
  }

  function saveToHistory(numbers) {
    const history = getHistory();
    const newEntry = {
      date: new Date().toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      numbers: numbers
    };
    
    history.unshift(newEntry); // 최신 결과를 맨 앞에 추가
    
    // 최대 10개까지만 저장
    if (history.length > 10) {
      history.splice(10);
    }
    
    localStorage.setItem('cleaningDutyHistory', JSON.stringify(history));
    displayHistory();
  }

  function getHistory() {
    const saved = localStorage.getItem('cleaningDutyHistory');
    return saved ? JSON.parse(saved) : [];
  }

  function displayHistory() {
    const history = getHistory();
    
    if (history.length === 0) {
      historyList.innerHTML = `
        <div class="text-center text-white-50 py-5">
          <i class="bi bi-inbox display-1 opacity-50"></i>
          <p class="mt-3 mb-0">아직 추첨 결과가 없습니다</p>
        </div>
      `;
      clearHistoryButton.disabled = true;
      return;
    }
    
    clearHistoryButton.disabled = false;
    
    historyList.innerHTML = history.map((entry, index) => `
      <div class="history-item" style="animation-delay: ${index * 0.1}s;">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="history-date">
            <i class="bi bi-calendar3 me-1"></i>
            ${entry.date}
          </div>
          <span class="badge bg-info rounded-pill">${index + 1}회차</span>
        </div>
        <div class="history-numbers">
          ${entry.numbers.map(num => `<div class="history-number">${num}</div>`).join('')}
        </div>
      </div>
    `).join('');
  }

  function clearHistory() {
    Swal.fire({
      title: '기록 삭제',
      text: '모든 추첨 기록을 삭제하시겠습니까?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: '삭제',
      cancelButtonText: '취소',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('cleaningDutyHistory');
        displayHistory();
        
        Swal.fire({
          title: '삭제 완료',
          text: '모든 추첨 기록이 삭제되었습니다.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  }
});
