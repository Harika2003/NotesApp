// Debug version deletion
const debugVersionDelete = async () => {
  try {
    console.log('🔍 Debugging version deletion...');
    
    // Step 1: Create a test note
    console.log('1️⃣ Creating test note...');
    const createResponse = await fetch('http://localhost:5000/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Debug Test Note',
        content: 'Original content for debugging'
      })
    });

    if (!createResponse.ok) {
      console.log('❌ Create failed:', createResponse.status, createResponse.statusText);
      const text = await createResponse.text();
      console.log('Response text:', text);
      return;
    }

    const testNote = await createResponse.json();
    console.log('✅ Test note created:', testNote._id);

    // Step 2: Update the note to create a version
    console.log('2️⃣ Creating version...');
    const updateResponse = await fetch(`http://localhost:5000/api/notes/${testNote._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Updated Debug Test Note',
        content: 'Updated content for debugging',
        hasChanges: true
      })
    });

    if (!updateResponse.ok) {
      console.log('❌ Update failed:', updateResponse.status, updateResponse.statusText);
      const text = await updateResponse.text();
      console.log('Response text:', text);
      return;
    }

    const updatedNote = await updateResponse.json();
    console.log('✅ Note updated with version:', updatedNote.versions.length, 'versions');

    // Step 3: Test version deletion with detailed debugging
    if (updatedNote.versions.length > 0) {
      console.log('3️⃣ Testing version deletion...');
      console.log('Deleting URL:', `http://localhost:5000/api/notes/${testNote._id}/versions/0`);
      
      const deleteResponse = await fetch(`http://localhost:5000/api/notes/${testNote._id}/versions/0`, {
        method: 'DELETE'
      });

      console.log('Delete response status:', deleteResponse.status);
      console.log('Delete response headers:', deleteResponse.headers);
      
      const contentType = deleteResponse.headers.get('content-type');
      console.log('Content type:', contentType);
      
      if (!deleteResponse.ok) {
        const text = await deleteResponse.text();
        console.log('❌ Delete failed response text:', text);
        return;
      }
      
      try {
        const deleteResult = await deleteResponse.json();
        console.log('✅ Version deleted successfully:', deleteResult);
      } catch (parseError) {
        const text = await deleteResponse.text();
        console.log('❌ Parse error:', parseError.message);
        console.log('❌ Response text:', text);
      }
    } else {
      console.log('ℹ️ No versions to delete');
    }
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    console.error('❌ Stack:', error.stack);
  }
};

// Run the debug
debugVersionDelete();
